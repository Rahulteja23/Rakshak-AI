"""Rakshak AI – Report Submission & Complaint Generation Routes"""
import uuid
import io
from datetime import datetime
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from models.schemas import ReportSubmitRequest, ReportResponse
from db import memory_store

router = APIRouter(prefix="/api/reports", tags=["Reports"])


@router.post("/submit", response_model=ReportResponse)
async def submit_report(request: ReportSubmitRequest):
    """Submit a scam/fraud report."""
    report_data = request.model_dump()
    report_id = memory_store.add_report(report_data)
    complaint_number = f"CYB-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:6].upper()}"

    return ReportResponse(
        report_id=report_id,
        status="RECEIVED",
        message="Your report has been submitted successfully. Complaint number saved for tracking.",
        complaint_number=complaint_number,
        created_at=datetime.now(),
    )


@router.get("/list")
async def list_reports(limit: int = 20):
    """List all submitted reports."""
    reports = memory_store.get_reports()[:limit]
    return [
        {**r, "timestamp": r["timestamp"].isoformat()}
        for r in reports
    ]


@router.get("/complaint/{report_id}")
async def download_complaint(report_id: str):
    """Generate and download a cybercrime complaint PDF."""
    reports = memory_store.get_reports()
    report = next((r for r in reports if r.get("report_id") == report_id), None)

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    try:
        pdf_bytes = _generate_complaint_pdf(report)
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=complaint_{report_id[:8]}.pdf"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {e}")


def _generate_complaint_pdf(report: dict) -> bytes:
    """Generate a formatted cybercrime complaint PDF using ReportLab."""
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import cm
        from reportlab.lib import colors
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
        from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4,
                                rightMargin=2*cm, leftMargin=2*cm,
                                topMargin=2*cm, bottomMargin=2*cm)

        styles = getSampleStyleSheet()
        story = []

        # Header
        header_style = ParagraphStyle('header', fontSize=16, fontName='Helvetica-Bold',
                                      alignment=TA_CENTER, textColor=colors.HexColor('#002366'),
                                      spaceAfter=4)
        sub_style = ParagraphStyle('sub', fontSize=11, fontName='Helvetica',
                                   alignment=TA_CENTER, textColor=colors.HexColor('#555555'),
                                   spaceAfter=2)
        body_style = ParagraphStyle('body', fontSize=10, fontName='Helvetica',
                                    leftIndent=0, spaceAfter=6)
        label_style = ParagraphStyle('label', fontSize=10, fontName='Helvetica-Bold',
                                     textColor=colors.HexColor('#002366'))

        story.append(Paragraph("🛡️ RAKSHAK AI – CYBERCRIME COMPLAINT", header_style))
        story.append(Paragraph("National Cyber Crime Reporting Portal (cybercrime.gov.in)", sub_style))
        story.append(Paragraph(f"Complaint Reference: CYB-{report.get('report_id', 'N/A')[:12].upper()}", sub_style))
        story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#FF9933')))
        story.append(Spacer(1, 0.4*cm))

        # Generated date
        story.append(Paragraph(f"Generated on: {datetime.now().strftime('%d %B %Y, %H:%M IST')}",
                                ParagraphStyle('date', fontSize=9, alignment=TA_RIGHT,
                                               textColor=colors.grey)))
        story.append(Spacer(1, 0.3*cm))

        def section(title, content_rows):
            story.append(Paragraph(title, label_style))
            story.append(Spacer(1, 0.1*cm))
            data = [[Paragraph(f"<b>{k}</b>", body_style),
                     Paragraph(str(v) if v else "—", body_style)]
                    for k, v in content_rows]
            t = Table(data, colWidths=[5*cm, 12*cm])
            t.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#F0F4FF')),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#DDDDDD')),
                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                ('PADDING', (0, 0), (-1, -1), 6),
            ]))
            story.append(t)
            story.append(Spacer(1, 0.4*cm))

        section("COMPLAINANT DETAILS", [
            ("Name", report.get("reporter_name", "—")),
            ("Phone", report.get("reporter_phone", "—")),
            ("Email", report.get("reporter_email", "—")),
            ("Location", report.get("location", "—")),
        ])

        section("INCIDENT DETAILS", [
            ("Incident Type", report.get("incident_type", "—")),
            ("Date of Incident", report.get("incident_date", "Not specified")),
            ("Amount Lost", f"₹{report.get('amount_lost', 0):,.0f}" if report.get("amount_lost") else "—"),
            ("Description", report.get("incident_description", "—")),
        ])

        section("SUSPECT INFORMATION", [
            ("Suspect Phone", report.get("suspected_number", "—")),
            ("Suspect Account", report.get("suspected_account", "—")),
            ("Evidence", report.get("evidence_text", "—")),
        ])

        story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#CCCCCC')))
        story.append(Spacer(1, 0.3*cm))
        story.append(Paragraph(
            "This complaint was auto-generated by <b>Rakshak AI</b>. "
            "File this document at your nearest cybercrime police station or upload at cybercrime.gov.in. "
            "Helpline: <b>1930</b>",
            ParagraphStyle('footer', fontSize=9, textColor=colors.grey, alignment=TA_CENTER)
        ))

        doc.build(story)
        return buffer.getvalue()

    except ImportError:
        # ReportLab not installed — return simple text as PDF bytes fallback
        text = (
            f"RAKSHAK AI CYBERCRIME COMPLAINT\n"
            f"{'='*50}\n"
            f"Report ID: {report.get('report_id', 'N/A')}\n"
            f"Name: {report.get('reporter_name', 'N/A')}\n"
            f"Type: {report.get('incident_type', 'N/A')}\n"
            f"Description: {report.get('incident_description', 'N/A')}\n"
            f"Generated: {datetime.now().isoformat()}\n"
        )
        return text.encode("utf-8")
