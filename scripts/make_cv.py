"""Genera el CV en PDF (español e inglés) con ReportLab.

Uso: SITE_URL=https://tu-dominio/ python3 scripts/make_cv.py
Sin SITE_URL, el CV no incluye la dirección del portfolio.
"""

import os
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

OUT = Path(__file__).resolve().parent.parent / "static" / "cv"
SITE = os.environ.get("SITE_URL", "").rstrip("/")
INK = HexColor("#14213d")
BLUE = HexColor("#1f3e9e")
MUTED = HexColor("#4a5570")

name = ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=20, leading=24, textColor=INK)
role = ParagraphStyle("role", fontName="Helvetica", fontSize=11.5, leading=15, textColor=BLUE)
contact = ParagraphStyle("contact", fontName="Helvetica", fontSize=9, leading=12.5, textColor=MUTED)
h = ParagraphStyle("h", fontName="Helvetica-Bold", fontSize=11, leading=14, textColor=BLUE, spaceBefore=9, spaceAfter=3)
body = ParagraphStyle("body", fontName="Helvetica", fontSize=9.6, leading=13, textColor=INK, alignment=TA_LEFT)
item = ParagraphStyle("item", parent=body, leftIndent=9, bulletIndent=0, spaceAfter=2.5)

LINKEDIN = "https://www.linkedin.com/in/hugo-dom%C3%ADnguez-b61134259/"

CONTENT = {
    "es": {
        "file": "Hugo_Dominguez_CV_ES.pdf",
        "title": "Hugo Domínguez Rojano - CV",
        "role": "Analista de datos junior · Sevilla o remoto",
        "portfolio": "Portfolio",
        "profile_h": "Perfil",
        "profile": "Busco mi primer puesto de analista de datos junior. Trabajo con Python y SQL en prácticas de Big Data "
                   "(InfluxDB 3, HBase, HDFS) y estoy cursando la especialización de FP en Inteligencia Artificial y Big Data. "
                   "Desde 2023 trabajo como vendedor con clientes mayoristas del sector cárnico: ofertas, pedidos y seguimiento de clientes.",
        "projects_h": "Proyectos con prueba en el portfolio",
        "projects": [
            "<b>Latencia de dos routers</b> (práctica, Big Data Aplicado, 2026). InfluxDB 3 en Docker, Python y SQL. "
            "Consultas de máximos, desviación y anomalías (media + 2 desviaciones estándar); plugin propio de downsampling cada cinco minutos. Datos simulados.",
            "<b>Compactación en HBase</b> (práctica, Big Data Aplicado, 2026). HBase y HDFS en Docker. Controlé flush y "
            "compactación: de cuatro HFiles a dos (minor) y a uno (major), conservando las 4.600 filas.",
            "<b>Mi Gym</b> (proyecto personal, código asistido por IA). App web instalable en JavaScript con Supabase; "
            "propone la carga de la siguiente sesión a partir del historial.",
        ],
        "exp_h": "Experiencia",
        "exp": [
            "<b>Vendedor</b>, Grupo Tello Alimentación. Septiembre de 2023 – actualidad. Atención comercial a clientes mayoristas del sector cárnico, elaboración de ofertas, gestión de pedidos y seguimiento de clientes.",
            "<b>Mozo de almacén</b>, sector de la videovigilancia.",
        ],
        "edu_h": "Formación",
        "edu": [
            "<b>Especialización de FP en Inteligencia Artificial y Big Data</b>, CEU Andalucía. En curso (sept. 2026 – jun. 2027).",
            "<b>Técnico Superior en Desarrollo de Aplicaciones Web</b>, CEU Andalucía, 2024–2026.",
            "<b>Técnico Superior en Comercio Internacional</b>.",
            "<b>Técnico en Actividades Comerciales</b>, Arenal Formación, 2021–2023.",
        ],
        "skills_h": "Herramientas",
        "skills": [
            "<b>Datos:</b> Python (Pandas, NumPy, Matplotlib, scikit-learn), SQL, Docker, Git.",
            "<b>Big Data (prácticas):</b> InfluxDB 3, HBase, HDFS, Hive.",
            "<b>Desarrollo web:</b> JavaScript, TypeScript, React, Next.js, Java, PostgreSQL, Supabase.",
            "<b>Aprendiendo:</b> Neo4j y Cypher, Rust, BigQuery.",
        ],
        "lang_h": "Idiomas",
        "langs": "Español nativo. Inglés B1, sin certificado.",
    },
    "en": {
        "file": "Hugo_Dominguez_CV_EN.pdf",
        "title": "Hugo Domínguez Rojano - CV",
        "role": "Junior data analyst · Seville (Spain) or remote",
        "portfolio": "Portfolio",
        "profile_h": "Profile",
        "profile": "I'm looking for my first junior data analyst role. I work with Python and SQL in Big Data coursework "
                   "(InfluxDB 3, HBase, HDFS) and I'm studying a vocational specialisation in Artificial Intelligence and Big Data. "
                   "Since 2023 I've worked as a sales representative with wholesale meat-sector customers: quotes, orders and customer follow-up.",
        "projects_h": "Projects with evidence in my portfolio",
        "projects": [
            "<b>Latency of two routers</b> (coursework, Big Data Aplicado, 2026). InfluxDB 3 in Docker, Python and SQL. "
            "Queries for maximums, standard deviation and anomalies (mean + 2 standard deviations); my own downsampling plugin every five minutes. Simulated data.",
            "<b>HBase compaction</b> (coursework, Big Data Aplicado, 2026). HBase and HDFS in Docker. I controlled flushes and "
            "compactions: from four HFiles to two (minor) and to one (major), keeping all 4,600 rows.",
            "<b>Mi Gym</b> (personal project, code written with AI assistance). Installable JavaScript web app with Supabase; "
            "it suggests the next session's load from the training history.",
        ],
        "exp_h": "Experience",
        "exp": [
            "<b>Sales representative</b>, Grupo Tello Alimentación (food distribution). September 2023 – present. Account management for wholesale meat-sector customers, quotes, order management and customer follow-up.",
            "<b>Warehouse operative</b>, video surveillance sector.",
        ],
        "edu_h": "Education",
        "edu": [
            "<b>Vocational specialisation in Artificial Intelligence and Big Data</b>, CEU Andalucía. In progress (Sep 2026 – Jun 2027).",
            "<b>Higher Technician in Web Application Development</b>, CEU Andalucía, 2024–2026.",
            "<b>Higher Technician in International Trade</b>.",
            "<b>Technician in Commercial Activities</b>, Arenal Formación, 2021–2023.",
        ],
        "skills_h": "Tools",
        "skills": [
            "<b>Data:</b> Python (Pandas, NumPy, Matplotlib, scikit-learn), SQL, Docker, Git.",
            "<b>Big Data (coursework):</b> InfluxDB 3, HBase, HDFS, Hive.",
            "<b>Web development:</b> JavaScript, TypeScript, React, Next.js, Java, PostgreSQL, Supabase.",
            "<b>Learning:</b> Neo4j and Cypher, Rust, BigQuery.",
        ],
        "lang_h": "Languages",
        "langs": "Spanish (native). English B1, not certified.",
    },
}


def build(lang):
    c = CONTENT[lang]
    OUT.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(str(OUT / c["file"]), pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm,
                            topMargin=16 * mm, bottomMargin=14 * mm, title=c["title"], author="Hugo Domínguez Rojano")
    links = [
        '<a href="mailto:hubusdom@gmail.com" color="#1f3e9e">hubusdom@gmail.com</a>',
        f'<a href="{LINKEDIN}" color="#1f3e9e">LinkedIn</a>',
        '<a href="https://github.com/Hubusdom1" color="#1f3e9e">github.com/Hubusdom1</a>',
    ]
    if SITE:
        links.append(f'{c["portfolio"]}: <a href="{SITE}/{"" if lang == "es" else "en/"}" color="#1f3e9e">{SITE.split("://")[-1]}</a>')
    story = [
        Paragraph("Hugo Domínguez Rojano", name),
        Paragraph(c["role"], role),
        Spacer(1, 3),
        Paragraph(" &nbsp;|&nbsp; ".join(links), contact),
        Paragraph(c["profile_h"], h),
        Paragraph(c["profile"], body),
        Paragraph(c["projects_h"], h),
        *[Paragraph(p, item, bulletText="•") for p in c["projects"]],
        Paragraph(c["exp_h"], h),
        *[Paragraph(p, item, bulletText="•") for p in c["exp"]],
        Paragraph(c["edu_h"], h),
        *[Paragraph(p, item, bulletText="•") for p in c["edu"]],
        Paragraph(c["skills_h"], h),
        *[Paragraph(p, item, bulletText="•") for p in c["skills"]],
        Paragraph(c["lang_h"], h),
        Paragraph(c["langs"], body),
    ]
    doc.build(story)
    print("CV generado:", OUT / c["file"], "(con portfolio)" if SITE else "(sin dirección del portfolio)")


if __name__ == "__main__":
    for lang in CONTENT:
        build(lang)
