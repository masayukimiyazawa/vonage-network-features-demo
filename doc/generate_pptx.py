#!/usr/bin/env python3
"""Generate PowerPoint presentation from Mermaid diagrams for Vonage Network Features Demo Architecture"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import os

# Output directory
DOC_DIR = "/Users/masayukimiyazawa/coding-test/vonage-network-features-demo/doc"
OUTPUT_FILE = os.path.join(DOC_DIR, "Vonage_Network_Features_Demo_Architecture.pptx")

# Color scheme (Vonage brand colors)
VONAGE_PURPLE = RGBColor(0x5D, 0x2D, 0x91)
VONAGE_DARK_PURPLE = RGBColor(0x3D, 0x1A, 0x6B)
VONAGE_LIGHT_PURPLE = RGBColor(0xE8, 0xE0, 0xF4)
VONAGE_TEAL = RGBColor(0x00, 0x96, 0x88)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
DARK_GRAY = RGBColor(0x33, 0x33, 0x33)
MEDIUM_GRAY = RGBColor(0x66, 0x66, 0x66)
LIGHT_GRAY = RGBColor(0xF5, 0xF5, 0xF5)
ACCENT_ORANGE = RGBColor(0xFF, 0x8C, 0x00)

def create_presentation():
    prs = Presentation()
    # Set slide size to 16:9 widescreen (default is 13.333 x 7.5 inches)
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    
    # ============================================================
    # SLIDE 1: Title Slide
    # ============================================================
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank layout
    
    # Background
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = VONAGE_PURPLE
    
    # Title
    txBox = slide.shapes.add_textbox(Inches(1), Inches(1.5), Inches(11), Inches(1.5))
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Vonage Network Features Demo"
    p.font.size = Pt(44)
    p.font.bold = True
    p.font.color.rgb = WHITE
    p.alignment = PP_ALIGN.CENTER
    
    # Subtitle
    txBox = slide.shapes.add_textbox(Inches(1), Inches(3), Inches(11), Inches(1))
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Architecture Documentation"
    p.font.size = Pt(28)
    p.font.color.rgb = RGBColor(0xBB, 0x99, 0xDD)
    p.alignment = PP_ALIGN.CENTER
    
    # Details
    txBox = slide.shapes.add_textbox(Inches(1), Inches(4.2), Inches(11), Inches(1.5))
    tf = txBox.text_frame
    tf.word_wrap = True
    details = [
        "React + Vite Frontend  |  Express.js Backend  |  Vonage Network APIs",
        "Identity Insights  •  Device Location  •  Quality on Demand  •  Silent Authentication",
        "Virtual Operator Testing Environment"
    ]
    for i, line in enumerate(details):
        if i == 0:
            p = tf.paragraphs[0]
        else:
            p = tf.add_paragraph()
        p.text = line
        p.font.size = Pt(16)
        p.font.color.rgb = RGBColor(0xDD, 0xCC, 0xEE)
        p.alignment = PP_ALIGN.CENTER
        p.space_after = Pt(8)
    
    # Version/date
    txBox = slide.shapes.add_textbox(Inches(1), Inches(6.2), Inches(11), Inches(0.5))
    tf = txBox.text_frame
    p = tf.paragraphs[0]
    p.text = "Generated: 2026  |  Confidential"
    p.font.size = Pt(12)
    p.font.color.rgb = RGBColor(0x99, 0x77, 0xBB)
    p.alignment = PP_ALIGN.CENTER

    # ============================================================
    # SLIDE 2: Table of Contents
    # ============================================================
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_slide_background(slide, WHITE)
    add_header_bar(slide, "Table of Contents")
    
    toc_items = [
        ("1", "System Architecture Overview", "High-level component diagram showing frontend, backend, Vonage APIs, and mock data"),
        ("2", "Authentication & Data Flow", "Sequence diagram covering app startup, PIN auth, feature testing, async polling, token refresh, logout"),
        ("3", "Frontend Component Architecture", "React component hierarchy: providers, contexts, pages, feature components, UI components"),
        ("4", "Backend Server Architecture", "Express.js middleware stack, auth layer, feature routes, Vonage client, config, mock system"),
        ("5", "Vonage Network Features Catalog", "All 10 features grouped by category: Identity Insights, Device/Network Quality, Verify, Additional"),
        ("6", "Key Technical Decisions", "Design patterns, security measures, testing strategy, deployment architecture"),
    ]
    
    y_start = Inches(1.5)
    for i, (num, title, desc) in enumerate(toc_items):
        y = y_start + Inches(i * 0.85)
        
        # Number circle
        shape = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(1), y, Inches(0.6), Inches(0.6))
        shape.fill.solid()
        shape.fill.fore_color.rgb = VONAGE_PURPLE
        shape.line.fill.background()
        tf = shape.text_frame
        tf.word_wrap = False
        p = tf.paragraphs[0]
        p.text = num
        p.font.size = Pt(20)
        p.font.bold = True
        p.font.color.rgb = WHITE
        p.alignment = PP_ALIGN.CENTER
        tf.paragraphs[0].space_before = Pt(0)
        tf.paragraphs[0].space_after = Pt(0)
        
        # Title
        txBox = slide.shapes.add_textbox(Inches(1.9), y - Inches(0.05), Inches(9), Inches(0.4))
        tf = txBox.text_frame
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(18)
        p.font.bold = True
        p.font.color.rgb = VONAGE_DARK_PURPLE
        
        # Description
        txBox = slide.shapes.add_textbox(Inches(1.9), y + Inches(0.35), Inches(9), Inches(0.4))
        tf = txBox.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = desc
        p.font.size = Pt(13)
        p.font.color.rgb = MEDIUM_GRAY

    # ============================================================
    # SLIDE 3: System Architecture Overview
    # ============================================================
    add_diagram_slide(prs, 
        "System Architecture Overview",
        "High-level architecture showing the four main layers: Frontend (React), Backend (Express), Vonage APIs, and Virtual Operator Mock Data",
        os.path.join(DOC_DIR, "architecture_overview.png"))

    # ============================================================
    # SLIDE 4: Authentication & Data Flow
    # ============================================================
    add_diagram_slide(prs,
        "Authentication & Data Flow Sequence",
        "Complete sequence diagram covering: app initialization, PIN authentication, feature testing (sync & async), proactive token refresh, and logout flow",
        os.path.join(DOC_DIR, "auth_and_data_flow.png"))

    # ============================================================
    # SLIDE 5: Frontend Component Architecture
    # ============================================================
    add_diagram_slide(prs,
        "Frontend Component Architecture",
        "React component hierarchy organized by: Context Providers (Router, Language, Auth), Core Components (App, Layout), Pages (Home, FeatureDetail, PinEntry), Contexts, Data Modules, FeatureDetail Sub-components, and UI Components",
        os.path.join(DOC_DIR, "component_architecture.png"))

    # ============================================================
    # SLIDE 6: Backend Server Architecture
    # ============================================================
    add_diagram_slide(prs,
        "Backend Server Architecture",
        "Express.js server structure: middleware stack (CORS, rate limit, security), authentication layer (token validation), feature API routes (10 insight endpoints + 3 async), Vonage API client, configuration module, and Virtual Operator mock system with deterministic responses",
        os.path.join(DOC_DIR, "server_architecture.png"))

    # ============================================================
    # SLIDE 7: Vonage Network Features Catalog
    # ============================================================
    add_diagram_slide(prs,
        "Vonage Network Features Catalog",
        "All 10 features organized by category: 6 Identity Insights (SIM Swap, Subscriber Match, Roaming, Reachability, Device Swap, Location Verification), 2 Device/Network Quality (Device Location, QoD), 1 Verify (Silent Auth), 3 Additional (Format, Original Carrier, Current Carrier). Shows common sync flow and async/polling flow for QoD and Silent Auth.",
        os.path.join(DOC_DIR, "features_overview.png"))

    # ============================================================
    # SLIDE 8: Key Technical Decisions
    # ============================================================
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_slide_background(slide, WHITE)
    add_header_bar(slide, "Key Technical Decisions")
    
    decisions = [
        ("🔐 Security-First Design", [
            "PIN-based authentication with SHA-256 hashing (no plaintext storage)",
            "Short-lived tokens (30 min TTL) with proactive refresh (<5 min remaining)",
            "Rate limiting (100 req/15min per IP) + request size limits (10KB)",
            "Security headers: X-Content-Type-Options, X-Frame-Options, X-XSS-Protection",
            "CORS restricted to allowed origins only"
        ]),
        ("🏗️ Architecture Patterns", [
            "React Context for global state (Auth, Language) — no Redux needed",
            "Express middleware chain for cross-cutting concerns",
            "Virtual Operator pattern for deterministic testing without live API keys",
            "SPA fallback serving for client-side routing",
            "Component-based feature pages with shared Mermaid diagram renderer"
        ]),
        ("🧪 Testing & Development", [
            "10 Virtual Operator numbers (990123400-990123499) with predefined behaviors",
            "Deterministic mock responses per feature per number — consistent UX",
            "Async polling pattern for QoD (session-based) and Silent Auth (check_url flow)",
            "Request deduplication via pendingRequests Map to prevent duplicate API calls",
            "Mermaid.js diagrams rendered client-side for sequence documentation"
        ]),
        ("🚀 Deployment & Operations", [
            "Single-node Express serves both API and static frontend (dist/)",
            "Vite dev proxy (/api → localhost:3001) for seamless local development",
            "Environment-based config via .env (API keys, PIN, ports, timeouts)",
            "Health endpoints (/_health, /api/health) for container orchestration",
            "Build output: optimized ES modules + CSS, ready for production hosting"
        ]),
    ]
    
    y = Inches(1.4)
    col_width = Inches(5.5)
    for col_idx, (category, items) in enumerate(decisions):
        x = Inches(0.8) + col_idx * Inches(6.2)
        
        # Category header
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, col_width, Inches(0.5))
        shape.fill.solid()
        shape.fill.fore_color.rgb = VONAGE_LIGHT_PURPLE
        shape.line.color.rgb = VONAGE_PURPLE
        tf = shape.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = category
        p.font.size = Pt(14)
        p.font.bold = True
        p.font.color.rgb = VONAGE_DARK_PURPLE
        p.alignment = PP_ALIGN.CENTER
        
        # Items
        for i, item in enumerate(items):
            item_y = y + Inches(0.6) + Inches(i * 0.7)
            txBox = slide.shapes.add_textbox(x + Inches(0.2), item_y, col_width - Inches(0.4), Inches(0.65))
            tf = txBox.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            p.text = f"• {item}"
            p.font.size = Pt(11)
            p.font.color.rgb = DARK_GRAY
            p.space_after = Pt(2)

    # ============================================================
    # SLIDE 9: Data Models & API Contracts
    # ============================================================
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_slide_background(slide, WHITE)
    add_header_bar(slide, "Data Models & API Contracts")
    
    # Request/Response examples
    models = [
        ("Feature Request (All Insights)", 
         'POST /api/{endpoint}\n{\n  "msisdn": "990123411",\n  "country": "XX"\n}'),
        ("SIM Swap Response",
         '{\n  "request_id": "uuid",\n  "insights": {\n    "sim_swap": {\n      "latest_sim_swap_at": "2017-11-14T01:07:28Z",\n      "is_swapped": false,\n      "status": {"code": "OK", "message": "Success"}\n    }\n  }\n}'),
        ("QoD Session Create Response",
         '{\n  "request_id": "uuid",\n  "insights": {\n    "qod": {\n      "qos_profile": "LOW_LATENCY",\n      "status": "REQUESTED",\n      "started_at": "...",\n      "expires_at": "..."\n    }\n  }\n}'),
        ("QoD Poll Final Response",
         '{\n  "request_id": "uuid",\n  "insights": {\n    "qod": {\n      "qos_profile": "LOW_LATENCY",\n      "status": "AVAILABLE",\n      "duration": 3600\n    }\n  }\n}'),
        ("Silent Auth Verify Response",
         '{\n  "request_id": "uuid",\n  "insights": {\n    "silent_auth": {\n      "authentication_status": "AUTHENTICATED",\n      "status": {"code": "OK", "message": "Success"}\n    }\n  }\n}'),
    ]
    
    y = Inches(1.4)
    for title, json_text in models:
        if y > Inches(6.5):
            break
            
        # Title
        txBox = slide.shapes.add_textbox(Inches(0.8), y, Inches(11), Inches(0.35))
        tf = txBox.text_frame
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = VONAGE_DARK_PURPLE
        y += Inches(0.35)
        
        # JSON box
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), y, Inches(11.5), Inches(1.1))
        shape.fill.solid()
        shape.fill.fore_color.rgb = RGBColor(0x1E, 0x1E, 0x2E)
        shape.line.color.rgb = RGBColor(0x44, 0x44, 0x66)
        tf = shape.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.15)
        tf.margin_right = Inches(0.15)
        tf.margin_top = Inches(0.08)
        tf.margin_bottom = Inches(0.08)
        p = tf.paragraphs[0]
        p.text = json_text
        p.font.size = Pt(9)
        p.font.name = 'Monospace'
        p.font.color.rgb = RGBColor(0xD4, 0xD4, 0xD4)
        y += Inches(1.2)

    # ============================================================
    # SLIDE 10: Deployment & Environment
    # ============================================================
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_slide_background(slide, WHITE)
    add_header_bar(slide, "Deployment Architecture & Environment")
    
    # Left column: Local Development
    add_section_box(slide, "Local Development", Inches(0.5), Inches(1.4), Inches(5.8), Inches(2.8), [
        "Frontend: Vite dev server (port 5173)",
        "  → Hot Module Replacement (HMR)",
        "  → Proxy /api/* → http://localhost:3001",
        "",
        "Backend: Node.js Express (port 3001)",
        "  → nodemon auto-reload on changes",
        "  → Serves API + static files (dist/) in prod",
        "",
        "Concurrent: npm run dev (both processes)",
        "",
        "Environment: .env file with VONAGE_API_KEY,",
        "VONAGE_API_SECRET, VITE_PIN_CODE, etc."
    ])
    
    # Right column: Production
    add_section_box(slide, "Production Deployment", Inches(6.8), Inches(1.4), Inches(5.8), Inches(2.8), [
        "Single Node.js process serves all traffic",
        "  → npm run build → creates dist/ folder",
        "  → npm start → node server/index.js",
        "",
        "Express serves:",
        "  → Static assets from dist/ (cached)",
        "  → API routes under /api/*",
        "  → SPA fallback: * → index.html",
        "",
        "Health checks:",
        "  → /_health (VCR)",
        "  → /api/health (load balancer)",
        "",
        "Config via environment variables",
        "  → No .env file in production"
    ])
    
    # Bottom: Environment Variables
    add_section_box(slide, "Key Environment Variables", Inches(0.5), Inches(4.5), Inches(12.1), Inches(2.5), [
        ("VONAGE_API_KEY / VONAGE_API_SECRET", "Vonage API credentials for live API calls"),
        ("VONAGE_API_HOST", "API endpoint (default: api-eu.vonage.com)"),
        ("SERVER_PORT", "Backend port (default: 3001)"),
        ("VITE_PIN_CODE", "PIN for authentication (empty = no auth)"),
        ("VITE_API_URL", "Frontend API base URL (default: http://localhost:5173)"),
        ("ALLOWED_ORIGINS", "CORS origins (comma-separated)"),
        ("RATE_LIMIT_WINDOW / RATE_LIMIT_MAX", "Rate limit window (ms) and max requests"),
        ("API_TIMEOUT", "Vonage API request timeout (ms, default: 30000)"),
    ], is_table=True)

    # ============================================================
    # Save
    # ============================================================
    prs.save(OUTPUT_FILE)
    print(f"Presentation saved to: {OUTPUT_FILE}")

def add_slide_background(slide, color):
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = color

def add_header_bar(slide, title_text):
    # Header bar
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(1))
    shape.fill.solid()
    shape.fill.fore_color.rgb = VONAGE_PURPLE
    shape.line.fill.background()
    
    # Title
    txBox = slide.shapes.add_textbox(Inches(0.5), Inches(0.15), Inches(12), Inches(0.7))
    tf = txBox.text_frame
    p = tf.paragraphs[0]
    p.text = title_text
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = WHITE

def add_diagram_slide(prs, title, description, image_path):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_slide_background(slide, WHITE)
    add_header_bar(slide, title)
    
    # Description
    txBox = slide.shapes.add_textbox(Inches(0.5), Inches(1.1), Inches(12), Inches(0.5))
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = description
    p.font.size = Pt(12)
    p.font.color.rgb = MEDIUM_GRAY
    
    # Image - scale to fit within slide margins while maintaining aspect ratio
    if os.path.exists(image_path):
        from PIL import Image
        img = Image.open(image_path)
        img_w, img_h = img.size
        img_ratio = img_w / img_h
        
        # Slide dimensions
        slide_w = Inches(13.333)
        slide_h = Inches(7.5)
        
        # Margins: left/right 0.5", top after header (1") + description (0.5") + gap (0.1") = 1.6", bottom 0.5"
        margin_left = Inches(0.5)
        margin_right = Inches(0.5)
        margin_top = Inches(1.6)
        margin_bottom = Inches(0.5)
        
        # Available space for image
        max_w = slide_w - margin_left - margin_right
        max_h = slide_h - margin_top - margin_bottom
        
        # Scale to fit within available space
        scale_w = max_w / img_w
        scale_h = max_h / img_h
        scale = min(scale_w, scale_h)
        
        display_w = img_w * scale
        display_h = img_h * scale
        
        # Center horizontally
        left = (slide_w - display_w) / 2
        top = margin_top
        
        slide.shapes.add_picture(image_path, left, top, display_w, display_h)
    else:
        # Placeholder if image not found
        txBox = slide.shapes.add_textbox(Inches(2), Inches(3), Inches(9), Inches(1))
        tf = txBox.text_frame
        p = tf.paragraphs[0]
        p.text = f"Diagram image not found: {os.path.basename(image_path)}"
        p.font.size = Pt(14)
        p.font.color.rgb = RGBColor(0xCC, 0x00, 0x00)
        p.alignment = PP_ALIGN.CENTER

def add_section_box(slide, title, left, top, width, height, items, is_table=False):
    # Background box
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    shape.fill.solid()
    shape.fill.fore_color.rgb = LIGHT_GRAY
    shape.line.color.rgb = RGBColor(0xDD, 0xDD, 0xDD)
    
    # Title
    txBox = slide.shapes.add_textbox(left + Inches(0.2), top + Inches(0.1), width - Inches(0.4), Inches(0.35))
    tf = txBox.text_frame
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = VONAGE_DARK_PURPLE
    
    if is_table:
        # Table-like layout for env vars
        y = top + Inches(0.5)
        col1_w = width * 0.35
        col2_w = width * 0.6
        for var_name, var_desc in items:
            # Variable name
            txBox = slide.shapes.add_textbox(left + Inches(0.2), y, col1_w, Inches(0.35))
            tf = txBox.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            p.text = var_name
            p.font.size = Pt(10)
            p.font.bold = True
            p.font.name = 'Monospace'
            p.font.color.rgb = VONAGE_DARK_PURPLE
            
            # Description
            txBox = slide.shapes.add_textbox(left + Inches(0.2) + col1_w + Inches(0.1), y, col2_w, Inches(0.35))
            tf = txBox.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            p.text = var_desc
            p.font.size = Pt(10)
            p.font.color.rgb = DARK_GRAY
            
            y += Inches(0.35)
    else:
        # Bullet list
        y = top + Inches(0.5)
        for item in items:
            if item == "":
                y += Inches(0.15)
                continue
            txBox = slide.shapes.add_textbox(left + Inches(0.3), y, width - Inches(0.6), Inches(0.3))
            tf = txBox.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            if item.startswith("  →"):
                p.text = item
                p.font.size = Pt(10)
                p.font.color.rgb = MEDIUM_GRAY
            else:
                p.text = f"• {item}"
                p.font.size = Pt(11)
                p.font.color.rgb = DARK_GRAY
            y += Inches(0.28)

if __name__ == "__main__":
    create_presentation()