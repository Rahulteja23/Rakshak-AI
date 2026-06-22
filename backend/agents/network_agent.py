"""
Rakshak AI – Fraud Network Intelligence Agent (Fixed)
"""
import re
import uuid
from typing import List, Dict, Optional, Set
from db import memory_store

try:
    import networkx as nx
    NX_AVAILABLE = True
except ImportError:
    NX_AVAILABLE = False


def _build_graph():
    if not NX_AVAILABLE:
        return None
    G = nx.Graph()
    data = memory_store.get_fraud_network_data("")
    for entity in data["entities"]:
        G.add_node(entity["id"], **entity)
    for conn in data["connections"]:
        G.add_edge(conn["source"], conn["target"],
                   connection_type=conn["connection_type"],
                   weight=conn["weight"])
    return G


def _detect_entity_type(identifier: str) -> str:
    s = identifier.strip()
    if re.match(r"^\+?[\d\-\s]{10,15}$", s):
        return "PHONE"
    if "@" in s:
        return "EMAIL"
    if any(c.isdigit() for c in s) and len(s) > 8:
        return "BANK"
    return "UNKNOWN"


def _find_node_by_identifier(identifier: str) -> Optional[str]:
    data = memory_store.get_fraud_network_data("")
    identifier_clean = identifier.strip().lower().replace(" ", "")
    for entity in data["entities"]:
        if identifier_clean in entity["identifier"].lower().replace(" ", ""):
            return entity["id"]
    return None


def _generate_recommendations(risk_score: int, connections: int, entity_type: str) -> List[str]:
    recs = []
    if risk_score >= 80:
        recs.append("🚨 HIGH-RISK node in known fraud network. Avoid all contact immediately.")
        recs.append("📋 File a complaint at cybercrime.gov.in with this analysis as evidence.")
    elif risk_score >= 50:
        recs.append("⚠️ MEDIUM-HIGH fraud risk. Exercise extreme caution.")
        recs.append("🔍 Do not transact without independent verification.")
    if connections >= 5:
        recs.append(f"🕸️ Connected to {connections} suspicious entities — part of an organized ring.")
    if entity_type == "BANK":
        recs.append("🏦 Report this bank account to your bank's fraud helpline immediately.")
    if entity_type == "PHONE":
        recs.append("📵 Block and report via Sanchar Saathi portal (sancharsaathi.gov.in).")
    if not recs:
        recs.append("✅ No direct fraud network connections found. Remain vigilant.")
    return recs


def analyze_network(identifier: str) -> Dict:
    G = _build_graph()
    data = memory_store.get_fraud_network_data("")
    entity_type = _detect_entity_type(identifier)
    matched_node_id = _find_node_by_identifier(identifier)

    all_nodes = [
        {"id": e["id"], "type": e["type"], "identifier": e["identifier"],
         "risk_score": e["risk_score"], "label": e["label"]}
        for e in data["entities"]
    ]
    all_edges = data["connections"]

    if G and matched_node_id and matched_node_id in G:
        cluster = nx.node_connected_component(G, matched_node_id)
        own_risk = G.nodes[matched_node_id].get("risk_score", 50)
        neighbors = list(G.neighbors(matched_node_id))
        neighbor_risks = [G.nodes[n].get("risk_score", 0) for n in neighbors]
        avg_nbr = sum(neighbor_risks) / len(neighbor_risks) if neighbor_risks else 0
        risk_score = min(int(own_risk * 0.6 + avg_nbr * 0.4) + len(neighbors) * 2, 100)

        components = list(nx.connected_components(G))
        cluster_id = next((f"CLUSTER-{i+1:03d}" for i, c in enumerate(components)
                           if matched_node_id in c), None)

        scam_count = sum(1 for nid in cluster if G.nodes[nid].get("risk_score", 0) >= 70)
        connections = G.degree(matched_node_id)
        recommendations = _generate_recommendations(risk_score, connections, entity_type)

        return {
            "query_entity": identifier,
            "entity_type": entity_type,
            "risk_score": risk_score,
            "cluster_id": cluster_id,
            "total_connections": connections,
            "network_nodes": all_nodes,
            "network_edges": all_edges,
            "connected_scam_count": scam_count,
            "recommendations": recommendations,
            "analysis_id": str(uuid.uuid4()),
        }

    # Not found — return full network for visualization, low risk
    recommendations = [
        "✅ This identifier was NOT found in known fraud networks.",
        "🔍 This does not guarantee safety — always verify unknown contacts.",
        "📊 The network visualization shows all active known fraud rings.",
    ]
    return {
        "query_entity": identifier,
        "entity_type": entity_type,
        "risk_score": 12,
        "cluster_id": None,
        "total_connections": 0,
        "network_nodes": all_nodes,
        "network_edges": all_edges,
        "connected_scam_count": 0,
        "recommendations": recommendations,
        "analysis_id": str(uuid.uuid4()),
    }
