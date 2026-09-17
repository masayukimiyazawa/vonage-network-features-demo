#!/usr/bin/env python3
"""Generate Japanese PowerPoint presentation from Mermaid diagrams for Vonage Network Features Demo Architecture"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import os

# Output directory
DOC_DIR = "/Users/masayukimiyazawa/coding-test/vonage-network-features-demo/doc"
OUTPUT_FILE = os.path.join(DOC_DIR, "Vonage_Network_Features_Demo_Architecture_JA.pptx")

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
    # SLIDE 1: Title Slide (Japanese)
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
    p.text = "アーキテクチャ設計書"
    p.font.size = Pt(28)
    p.font.color.rgb = RGBColor(0xBB, 0x99, 0xDD)
    p.alignment = PP_ALIGN.CENTER
    
    # Details
    txBox = slide.shapes.add_textbox(Inches(1), Inches(4.2), Inches(11), Inches(1.5))
    tf = txBox.text_frame
    tf.word_wrap = True
    details = [
        "React + Vite フロントエンド  |  Express.js バックエンド  |  Vonage ネットワーク API",
        "Identity Insights  •  デバイスロケーション  •  Quality on Demand  •  Silent Authentication",
        "Virtual Operator テスト環境"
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
    p.text = "生成: 2026年  |  社外秘"
    p.font.size = Pt(12)
    p.font.color.rgb = RGBColor(0x99, 0x77, 0xBB)
    p.alignment = PP_ALIGN.CENTER

    # ============================================================
    # SLIDE 2: Table of Contents (Japanese)
    # ============================================================
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_slide_background(slide, WHITE)
    add_header_bar(slide, "目次")
    
    toc_items = [
        ("1", "システム アーキテクチャ概要", "フロントエンド、バックエンド、Vonage API、モックデータの4層構成を示す高レベル図"),
        ("2", "認証とデータフロー", "アプリ起動、PIN認証、機能テスト（同期・非同期）、プロアクティブ トークン更新、ログアウトを網羅するシーケンス図"),
        ("3", "フロントエンド コンポーネント アーキテクチャ", "Reactコンポーネント階層：プロバイダ、コンテキスト、ページ、機能コンポーネント、UIコンポーネント"),
        ("4", "バックエンド サーバー アーキテクチャ", "Express.jsミドルウェアスタック、認証層、機能APIルート、Vonageクライアント、設定、モックシステム"),
        ("5", "Vonageネットワーク機能カタログ", "全10機能をカテゴリ別整理：Identity Insights、デバイス/ネットワーク品質、Verify、追加機能"),
        ("6", "主要技術的決定事項", "設計パターン、セキュリティ対策、テスト戦略、デプロイメント アーキテクチャ"),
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
        "システム アーキテクチャ概要",
        "フロントエンド（React）、バックエンド（Express）、Vonage API、Virtual Operatorモックデータの4層構成を示すハイレベル図",
        os.path.join(DOC_DIR, "architecture_overview.png"))

    # ============================================================
    # SLIDE 4: Authentication & Data Flow
    # ============================================================
    add_diagram_slide(prs,
        "認証とデータフロー シーケンス",
        "アプリ初期化、PIN認証、機能テスト（同期・非同期）、プロアクティブ トークン更新、ログアウトフローを網羅する完全なシーケンス図",
        os.path.join(DOC_DIR, "auth_and_data_flow.png"))

    # ============================================================
    # SLIDE 5: Frontend Component Architecture
    # ============================================================
    add_diagram_slide(prs,
        "フロントエンド コンポーネント アーキテクチャ",
        "Reactコンポーネント階層：Contextプロバイダ（Router、Language、Auth）、コアコンポーネント（App、Layout）、ページ（Home、FeatureDetail、PinEntry）、コンテキスト、データモジュール、FeatureDetailサブコンポーネント、UIコンポーネント",
        os.path.join(DOC_DIR, "component_architecture.png"))

    # ============================================================
    # SLIDE 6: Backend Server Architecture
    # ============================================================
    add_diagram_slide(prs,
        "バックエンド サーバー アーキテクチャ",
        "Express.jsサーバ構造：ミドルウェアスタック（CORS、レート制限、セキュリティ）、認証層（トークン検証）、機能APIルート（10のInsightエンドポイント＋3の非同期）、Vonage APIクライアント、設定モジュール、決定論的応答を持つVirtual Operatorモックシステム",
        os.path.join(DOC_DIR, "server_architecture.png"))

    # ============================================================
    # SLIDE 7: Vonage Network Features Catalog
    # ============================================================
    add_diagram_slide(prs,
        "Vonage ネットワーク機能カタログ",
        "全10機能をカテゴリ別に整理：6つのIdentity Insights（SIM Swap、Subscriber Match、Roaming、Reachability、Device Swap、Location Verification）、2つのDevice/Network Quality（Device Location、QoD）、1つのVerify（Silent Auth）、3つの追加機能（Format、Original Carrier、Current Carrier）。QoDとSilent Auth用の共通同期フローと非同期/ポーリングフローを表示",
        os.path.join(DOC_DIR, "features_overview.png"))

    # ============================================================
    # SLIDE 8: Key Technical Decisions (Japanese)
    # ============================================================
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_slide_background(slide, WHITE)
    add_header_bar(slide, "主要技術的決定事項")
    
    decisions = [
        ("🔐 セキュリティ ファースト設計", [
            "SHA-256ハッシュによるPINベース認証（平文保存なし）",
            "短命トークン（30分 TTL）＋ プロアクティブ更新（残り5分未満で自動更新）",
            "レート制限（IPあたり 100req/15分）＋ リクエストサイズ制限（10KB）",
            "セキュリティヘッダー：X-Content-Type-Options、X-Frame-Options、X-XSS-Protection",
            "許可されたオリジンのみにCORS制限"
        ]),
        ("🏗️ アーキテクチャ パターン", [
            "React Contextによるグローバル状態管理（Auth、Language）〜 Redux不要",
            "横断的関心事のためのExpressミドルウェアチェーン",
            "ライブAPIキー不要の決定論的テストを実現するVirtual Operatorパターン",
            "クライアントサイドルーティング対応のSPAフォールバック配信",
            "共有Mermaidダイアグラムレンダラを持つコンポーネントベース機能ページ"
        ]),
        ("🧪 テストと開発", [
            "事前定義済み動作を持つ10のVirtual Operator番号（990123400-990123499）",
            "機能別・番号別の決定論的モック応答 〜 一貫したUX",
            "QoD（セッションベース）とSilent Auth（check_urlフロー）の非同期ポーリングパターン",
            "pendingRequests Mapによるリクエスト重複排除でAPI二重呼び出し防止",
            "Mermaid.jsによるクライアントサイドシーケンス図レンダリングでドキュメント化"
        ]),
        ("🚀 デプロイメントと運用", [
            "単一Node.jsプロセスでAPIと静的フロントエンド（dist/）を両方配信",
            "Vite開発プロキシ（/api → localhost:3001）でシームレスなローカル開発",
            ".env経由の環境ベース設定（APIキー、PIN、ポート、タイムアウト）",
            "コンテナオーケストレーション用ヘルスエンドポイント（/_health、/api/health）",
            "ビルド出力：最適化済みESモジュール＋CSS、本番ホスティング対応"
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
    # SLIDE 9: Data Models & API Contracts (Japanese)
    # ============================================================
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_slide_background(slide, WHITE)
    add_header_bar(slide, "データモデルとAPI契約")
    
    # Request/Response examples
    models = [
        ("機能リクエスト（全Insight共通）",
         'POST /api/{endpoint}\n{\n  "msisdn": "990123411",\n  "country": "XX"\n}'),
        ("SIM Swap レスポンス",
         '{\n  "request_id": "uuid",\n  "insights": {\n    "sim_swap": {\n      "latest_sim_swap_at": "2017-11-14T01:07:28Z",\n      "is_swapped": false,\n      "status": {"code": "OK", "message": "Success"}\n    }\n  }\n}'),
        ("QoD セッション作成レスポンス",
         '{\n  "request_id": "uuid",\n  "insights": {\n    "qod": {\n      "qos_profile": "LOW_LATENCY",\n      "status": "REQUESTED",\n      "started_at": "...",\n      "expires_at": "..."\n    }\n  }\n}'),
        ("QoD ポーリング最終レスポンス",
         '{\n  "request_id": "uuid",\n  "insights": {\n    "qod": {\n      "qos_profile": "LOW_LATENCY",\n      "status": "AVAILABLE",\n      "duration": 3600\n    }\n  }\n}'),
        ("Silent Auth 検証レスポンス",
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
    # SLIDE 10: Deployment & Environment (Japanese)
    # ============================================================
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_slide_background(slide, WHITE)
    add_header_bar(slide, "デプロイメント アーキテクチャと環境")
    
    # Left column: Local Development
    add_section_box(slide, "ローカル開発環境", Inches(0.5), Inches(1.4), Inches(5.8), Inches(2.8), [
        "フロントエンド: Vite開発サーバ（ポート 5173）",
        "  → Hot Module Replacement (HMR)",
        "  → プロキシ /api/* → http://localhost:3001",
        "",
        "バックエンド: Node.js Express（ポート 3001）",
        "  → nodemonによる自動リロード",
        "  → 本番ではAPI＋静的ファイル（dist/）を配信",
        "",
        "同時実行: npm run dev（両プロセス）",
        "",
        "環境: .envファイルでVONAGE_API_KEY、",
        "VONAGE_API_SECRET、VITE_PIN_CODE等を設定"
    ])
    
    # Right column: Production
    add_section_box(slide, "本番デプロイメント", Inches(6.8), Inches(1.4), Inches(5.8), Inches(2.8), [
        "単一Node.jsプロセスで全トラフィックを処理",
        "  → npm run build → dist/フォルダ作成",
        "  → npm start → node server/index.js",
        "",
        "Expressが配信:",
        "  → dist/から静的アセット（キャッシュ済み）",
        "  → /api/* 配下のAPIルート",
        "  → SPAフォールバック: * → index.html",
        "",
        "ヘルスチェック:",
        "  → /_health (VCR用)",
        "  → /api/health (ロードバランサー用)",
        "",
        "設定は環境変数経由",
        "  → 本番では.envファイル不使用"
    ])
    
    # Bottom: Environment Variables
    add_section_box(slide, "主要環境変数", Inches(0.5), Inches(4.5), Inches(12.1), Inches(2.5), [
        ("VONAGE_API_KEY / VONAGE_API_SECRET", "ライブAPI呼び出し用のVonage API認証情報"),
        ("VONAGE_API_HOST", "APIエンドポイント（デフォルト: api-eu.vonage.com）"),
        ("SERVER_PORT", "バックエンドポート（デフォルト: 3001）"),
        ("VITE_PIN_CODE", "認証用PIN（空 = 認証なし）"),
        ("VITE_API_URL", "フロントエンドAPIベースURL（デフォルト: http://localhost:5173）"),
        ("ALLOWED_ORIGINS", "CORS許可オリジン（カンマ区切り）"),
        ("RATE_LIMIT_WINDOW / RATE_LIMIT_MAX", "レート制限ウィンドウ（ms）と最大リクエスト数"),
        ("API_TIMEOUT", "Vonage APIリクエストタイムアウト（ms、デフォルト: 30000）"),
    ], is_table=True)

    # ============================================================
    # Save
    # ============================================================
    prs.save(OUTPUT_FILE)
    print(f"Japanese presentation saved to: {OUTPUT_FILE}")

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