from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "output" / "pdf" / "CrossPay_CodeRelay5_Round1.pdf"
EVENT_MARK = ROOT / "tmp" / "pdfs" / "event-mark.png"

PAGE_W, PAGE_H = landscape(A4)
PANEL_Y = 60
PANEL_H = PAGE_H - 120
PANEL_TOP = PANEL_Y + PANEL_H
PANEL_RIGHT = PAGE_W
M = 40

CREAM = colors.HexColor("#F7F0EB")
NAVY = colors.HexColor("#223251")
INK = colors.HexColor("#192238")
RED = colors.HexColor("#B31332")
PINK = colors.HexColor("#C34C76")
MUTED = colors.HexColor("#798195")
LINE = colors.HexColor("#E2D8D0")
WHITE = colors.HexColor("#FFFEFC")
PALE_RED = colors.HexColor("#F6E6E9")
PALE_BLUE = colors.HexColor("#E9EEF5")
GREEN = colors.HexColor("#4B806B")

FONT_PATH = Path(r"C:\Windows\Fonts")
pdfmetrics.registerFont(TTFont("Arial", str(FONT_PATH / "arial.ttf")))
pdfmetrics.registerFont(TTFont("Arial-Bold", str(FONT_PATH / "arialbd.ttf")))


def wrapped(c, text, x, y, width, size=11, color=INK, font="Arial", leading=None):
    leading = leading or size * 1.38
    lines = simpleSplit(text, font, size, width)
    c.setFillColor(color)
    c.setFont(font, size)
    for line in lines:
        c.drawString(x, y, line)
        y -= leading
    return y


def draw_tracking(c, text, x, y, size=8.5, color=NAVY, gap=1.4, font="Arial-Bold"):
    obj = c.beginText(x, y)
    obj.setFont(font, size)
    obj.setFillColor(color)
    obj.setCharSpace(gap)
    obj.textLine(text)
    c.drawText(obj)
    reset = c.beginText(x, y)
    reset.setCharSpace(0)
    c.drawText(reset)


def draw_mark(c, x, y, size=25):
    c.saveState()
    c.setLineWidth(1.8)
    c.setStrokeColor(NAVY)
    c.circle(x + size / 2, y + size / 2, size * 0.46, stroke=1, fill=0)
    c.setStrokeColor(PINK)
    c.circle(x + size / 2, y + size / 2, size * 0.32, stroke=1, fill=0)
    c.setFillColor(NAVY)
    c.setFont("Arial-Bold", size * 0.5)
    c.drawCentredString(x + size / 2, y + size * 0.32, "R")
    c.restoreState()


def common_page(c, page_num):
    c.setFillColor(colors.white)
    c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)
    c.setFillColor(CREAM)
    c.rect(0, PANEL_Y, PAGE_W, PANEL_H, fill=1, stroke=0)
    draw_tracking(c, "CODE RELAY 5.0", M, PANEL_TOP - 27, 8.5, INK, 2.0)
    c.setFont("Arial-Bold", 8.2)
    c.setFillColor(INK)
    c.drawRightString(PAGE_W - M, PANEL_TOP - 27, "ROUND 1  |  IDEA SUBMISSION")
    c.setStrokeColor(LINE)
    c.setLineWidth(0.8)
    c.line(M, PANEL_TOP - 44, PAGE_W - M, PANEL_TOP - 44)
    c.setStrokeColor(NAVY)
    c.setLineWidth(0.7)
    c.line(0, PANEL_Y + 34, PAGE_W, PANEL_Y + 34)
    draw_mark(c, M, PANEL_Y + 7, 23)
    draw_tracking(c, "#SPRINTTOINNOVATION", M + 34, PANEL_Y + 15, 7.2, MUTED, 1.4)
    c.setFillColor(RED)
    c.setFont("Arial-Bold", 12)
    c.drawRightString(PAGE_W - M, PANEL_Y + 14, str(page_num))


def section_title(c, number, title, subtitle=None, title_size=28):
    if number:
        c.setFillColor(RED)
        c.setFont("Arial-Bold", 15)
        c.drawString(M, PANEL_TOP - 75, number)
    c.setFillColor(INK)
    c.setFont("Arial-Bold", title_size)
    c.drawString(M, PANEL_TOP - 105, title)
    if subtitle:
        wrapped(c, subtitle, M, PANEL_TOP - 132, PAGE_W - 2 * M, 11.2, MUTED, "Arial", 15)


def card(c, x, y, w, h, fill=WHITE, stroke=LINE, radius=10):
    c.setFillColor(fill)
    c.setStrokeColor(stroke)
    c.setLineWidth(0.9)
    c.roundRect(x, y, w, h, radius, fill=1, stroke=1)


def mini_label(c, text, x, y, color=RED, size=8.2):
    draw_tracking(c, text.upper(), x, y, size, color, 1.1)


def bullet(c, text, x, y, width, size=10.2, leading=13.5):
    c.setFillColor(RED)
    c.circle(x + 3, y + 3, 2.2, fill=1, stroke=0)
    return wrapped(c, text, x + 13, y, width - 13, size, INK, "Arial", leading) - 5


def chevron(c, x, y, color=RED, scale=1):
    c.saveState()
    c.setStrokeColor(color)
    c.setLineWidth(1.5)
    c.line(x, y + 4 * scale, x + 5 * scale, y)
    c.line(x + 5 * scale, y, x, y - 4 * scale)
    c.restoreState()


def page_cover(c):
    c.setFillColor(colors.white)
    c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)
    c.setFillColor(CREAM)
    c.rect(0, PANEL_Y, 480, PANEL_H, fill=1, stroke=0)
    c.setFillColor(NAVY)
    c.rect(480, PANEL_Y, PAGE_W - 480, PANEL_H, fill=1, stroke=0)

    p = c.beginPath()
    p.moveTo(682, PANEL_TOP)
    p.lineTo(PAGE_W, PANEL_TOP)
    p.lineTo(PAGE_W, 361)
    p.lineTo(782, 405)
    p.close()
    c.setFillColor(RED)
    c.drawPath(p, fill=1, stroke=0)
    p = c.beginPath()
    p.moveTo(502, PANEL_Y)
    p.lineTo(636, PANEL_Y)
    p.lineTo(738, 155)
    p.lineTo(645, 247)
    p.close()
    c.setFillColor(RED)
    c.drawPath(p, fill=1, stroke=0)
    c.setStrokeColor(PINK)
    c.setLineWidth(1.6)
    path = c.beginPath()
    path.moveTo(822, 229)
    path.curveTo(775, 271, 820, 289, 842, 310)
    c.drawPath(path, stroke=1, fill=0)

    if EVENT_MARK.exists():
        c.drawImage(ImageReader(str(EVENT_MARK)), 43, 459, width=204, height=59, mask="auto")
    else:
        draw_mark(c, 43, 478, 36)
        draw_tracking(c, "WEB AND DESIGN SOCIETY", 88, 497, 8.5, INK, 1.1)
        draw_tracking(c, "IIT BHUBANESWAR", 88, 480, 8.5, INK, 1.1)

    c.setFillColor(NAVY)
    c.setFont("Arial-Bold", 67)
    c.drawString(44, 344, "CODE")
    c.setFillColor(RED)
    c.drawString(44, 277, "RELAY")
    c.setFillColor(PINK)
    c.drawString(44, 211, "5.0")

    c.setStrokeColor(NAVY)
    c.setLineWidth(1.2)
    c.roundRect(44, 132, 236, 32, 16, fill=0, stroke=1)
    c.setFillColor(NAVY)
    c.setFont("Arial-Bold", 9)
    c.drawCentredString(162, 143, "IDEA SUBMISSION  -  ROUND 1")
    c.setFillColor(MUTED)
    c.setFont("Arial", 9.5)
    c.drawString(45, 111, "A working MVP for recipient-first test-token sends.")

    card(c, 516, 154, 293, 281, WHITE, WHITE, 12)
    mini_label(c, "Hackathon MVP", 543, 402)
    c.setFillColor(NAVY)
    c.setFont("Arial-Bold", 26)
    c.drawString(543, 371, "CrossPay")
    c.setFillColor(MUTED)
    c.setFont("Arial", 9.5)
    c.drawString(543, 350, "Identifier-first Sepolia token send")
    c.setStrokeColor(LINE)
    c.line(543, 333, 782, 333)

    mini_label(c, "Team name", 543, 309, NAVY, 7.8)
    c.setFillColor(INK)
    c.setFont("Arial-Bold", 12)
    c.drawString(543, 291, "S.H.I.E.L.D-X")
    mini_label(c, "Domain", 543, 262, NAVY, 7.8)
    c.setFillColor(INK)
    c.setFont("Arial", 10.3)
    c.drawString(543, 244, "FinTech | cross-border payments")
    mini_label(c, "Suggested track", 543, 215, NAVY, 7.8)
    c.drawString(543, 197, "Web3 | blockchain")
    c.setFillColor(PALE_RED)
    c.roundRect(543, 168, 145, 18, 9, fill=1, stroke=0)
    c.setFillColor(RED)
    c.setFont("Arial-Bold", 7.4)
    c.drawCentredString(615.5, 174, "MVP DEMO  |  SEPOLIA TESTNET")
    c.showPage()


def page_problem(c):
    common_page(c, 2)
    section_title(
        c,
        "01",
        "PROBLEM STATEMENT",
        "Direct token transfers expose senders to wallet addresses, network choices, and technical status checks.",
    )
    body = (
        "A direct token transfer starts with a wallet address and network details. A sender can struggle to "
        "confirm they have the right person and amount before approving. The CrossPay MVP lets a sender "
        "look up an email or phone identifier, review a test-token transfer, and sign it with their own wallet."
    )
    wrapped(c, body, M, 379, PAGE_W - 2 * M, 11.1, INK, "Arial", 15)

    gap = 13
    w = (PAGE_W - 2 * M - 2 * gap) / 3
    y, h = 145, 174
    items = [
        ("TARGET USER", "People who can use an EVM wallet but want to find a recipient by a familiar identifier.", PALE_BLUE),
        ("MVP PAIN POINT", "Copying a raw wallet address and checking token, network, and transfer status takes extra care.", WHITE),
        ("WHAT THIS MVP TESTS", "Can verified recipient lookup and a clear review step make a test-token send easier to follow?", PALE_RED),
    ]
    for i, (label, text, fill) in enumerate(items):
        x = M + i * (w + gap)
        card(c, x, y, w, h, fill, LINE)
        mini_label(c, label, x + 18, y + h - 28)
        wrapped(c, text, x + 18, y + h - 57, w - 36, 10.5, INK, "Arial", 14.5)
    c.showPage()


def page_product(c):
    common_page(c, 3)
    section_title(
        c,
        "02",
        "PRODUCT IDEA",
        "The MVP looks up a Sepolia recipient from an email or phone, then lets the sender approve an ERC-20 test-token transfer; the API enforces verification.",
    )

    card(c, M, 151, 354, 211, WHITE, LINE)
    mini_label(c, "Implemented in the MVP", M + 20, 338)
    bullets = [
        "Demo sign-in opens the dashboard; it is a local demo session, not production authentication.",
        "Supabase lookup finds the profile and linked wallet from an email or phone identifier.",
        "An injected wallet connects on Sepolia and reads its ERC-20 test-token balance.",
        "The send flow checks amount and balance, then presents recipient and network for review.",
        "The sender signs; a Node API verifies on-chain details and saves transaction history.",
    ]
    y = 312
    for text in bullets:
        y = bullet(c, text, M + 18, y, 316, 9.9, 12.8)

    x2 = 414
    card(c, x2, 151, PAGE_W - M - x2, 211, PALE_BLUE, LINE)
    mini_label(c, "The live send path", x2 + 20, 338, NAVY)
    flow = [
        ("01", "DEMO ACCESS", "Continue through the local demo sign-in."),
        ("02", "FIND", "Use a verified email or phone identifier."),
        ("03", "REVIEW", "Check recipient, amount, token, and network."),
        ("04", "SIGN", "Approve the transfer in the connected wallet."),
    ]
    yy = 304
    for num, title, desc in flow:
        c.setFillColor(RED)
        c.circle(x2 + 29, yy + 3, 11, fill=1, stroke=0)
        c.setFillColor(colors.white)
        c.setFont("Arial-Bold", 7.8)
        c.drawCentredString(x2 + 29, yy, num)
        mini_label(c, title, x2 + 50, yy + 5, NAVY, 7.6)
        wrapped(c, desc, x2 + 50, yy - 10, PAGE_W - M - (x2 + 65), 8.5, MUTED, "Arial", 10.3)
        yy -= 43

    c.setFillColor(RED)
    c.setFont("Arial-Bold", 8.3)
    c.drawString(M + 2, 126, "MVP BOUNDARY")
    wrapped(
        c,
        "This MVP uses a local demo session and Sepolia test tokens. It has no production authentication, fiat conversion, payout rail, or mainnet transfer.",
        M + 124,
        126,
        PAGE_W - 2 * M - 124,
        9.2,
        MUTED,
        "Arial",
        12,
    )
    c.showPage()


def step_card(c, x, y, w, h, number, heading, desc, fill=WHITE):
    card(c, x, y, w, h, fill, LINE, 9)
    c.setFillColor(RED)
    c.circle(x + 21, y + h - 25, 12, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.setFont("Arial-Bold", 8.2)
    c.drawCentredString(x + 21, y + h - 28, number)
    mini_label(c, heading, x + 14, y + h - 53, NAVY, 7.6)
    wrapped(c, desc, x + 14, y + h - 72, w - 28, 8.5, INK, "Arial", 11.3)


def page_walkthrough(c):
    common_page(c, 4)
    section_title(
        c,
        None,
        "HOW THE MVP WORKS",
        "This is the implemented /send flow. The /demo page's sample screens and route animation are illustrative; they do not submit a transaction.",
        24,
    )
    gap = 10
    x0 = M
    w = (PAGE_W - 2 * M - 4 * gap) / 5
    y, h = 208, 163
    steps = [
        ("01", "DEMO LOGIN", "The email or phone form opens a local demo session. It does not create or verify a production account."),
        ("02", "CONNECT", "Connect an injected wallet on Sepolia and read its configured ERC-20 test-token balance."),
        ("03", "LOOK UP", "Enter an email or phone. Supabase returns the linked profile and wallet; the API requires a verified identifier."),
        ("04", "REVIEW + SIGN", "Check recipient, amount, balance, token, and network; the sender approves in their wallet."),
        ("05", "VERIFY + SAVE", "The API checks sender, destination, token, amount, receipt, and Transfer log, then saves the result."),
    ]
    for i, (num, heading, desc) in enumerate(steps):
        x = x0 + i * (w + gap)
        step_card(c, x, y, w, h, num, heading, desc, WHITE if i % 2 == 0 else PALE_BLUE)
        if i < len(steps) - 1:
            chevron(c, x + w + 2, y + h / 2, RED, 0.8)

    c.setFillColor(RED)
    c.setFont("Arial-Bold", 8.5)
    c.drawString(M, 183, "UNDER THE UI")
    c.setFillColor(MUTED)
    c.setFont("Arial", 8.3)
    c.drawRightString(PAGE_W - M, 183, "Transaction status is saved to backend history.")

    labels = ["IDENTIFIER LOOKUP", "USER-SIGNED TRANSFER", "SEPOLIA RECEIPT", "SUPABASE STATUS"]
    strip_y, strip_h = 128, 34
    strip_gap = 8
    strip_w = (PAGE_W - 2 * M - 3 * strip_gap) / 4
    for i, label in enumerate(labels):
        x = M + i * (strip_w + strip_gap)
        c.setFillColor(PALE_RED if i == 0 else (PALE_BLUE if i in (1, 2) else WHITE))
        c.setStrokeColor(LINE)
        c.roundRect(x, strip_y, strip_w, strip_h, 8, fill=1, stroke=1)
        c.setFillColor(NAVY)
        c.setFont("Arial-Bold", 7.2)
        c.drawCentredString(x + strip_w / 2, strip_y + 13, label)
        if i < len(labels) - 1:
            chevron(c, x + strip_w + 1, strip_y + strip_h / 2, RED, 0.7)
    c.setFillColor(MUTED)
    c.setFont("Arial", 8.1)
    c.drawString(M, 108, "Test token only. Wallet approval is required; Sepolia ETH covers network fees. No fiat or real funds move.")
    c.showPage()


def compare_row(c, x, y, w, label, text, fill=WHITE):
    card(c, x, y - 43, w, 43, fill, LINE, 7)
    c.setFillColor(RED)
    c.circle(x + 15, y - 21, 3, fill=1, stroke=0)
    mini_label(c, label, x + 26, y - 16, NAVY, 7.1)
    wrapped(c, text, x + 26, y - 30, w - 39, 8.2, MUTED, "Arial", 10)


def page_unique(c):
    common_page(c, 5)
    section_title(
        c,
        "03",
        "HOW UNIQUE IS IT?",
        "The MVP changes the send flow: find a recipient by verified identifier, while keeping approval in the sender's wallet.",
        26,
    )
    x1, x2 = M, 433
    w = 369
    mini_label(c, "Address-first wallet flow", x1 + 4, 373, MUTED, 7.8)
    mini_label(c, "CrossPay MVP", x2 + 4, 373, RED, 7.8)
    rows_left = [
        ("RAW ADDRESS", "The sender must already have the recipient's wallet address."),
        ("MANUAL CHECKS", "Recipient, token, network, and amount must all be checked before approval."),
        ("STATUS CHECK", "A submitted transaction still needs a confirmation check."),
    ]
    rows_right = [
        ("EMAIL OR PHONE", "Look up the profile and linked wallet through Supabase."),
        ("VISIBLE REVIEW", "Show recipient, amount, balance, token, and Sepolia before approval."),
        ("API VERIFICATION", "Check transaction data and the receipt log before saving its status."),
    ]
    yy = 350
    for i, (left, right) in enumerate(zip(rows_left, rows_right)):
        compare_row(c, x1, yy, w, left[0], left[1], WHITE if i % 2 == 0 else PALE_BLUE)
        compare_row(c, x2, yy, w, right[0], right[1], WHITE if i % 2 == 0 else PALE_RED)
        yy -= 55
    c.setFillColor(NAVY)
    c.setFont("Arial-Bold", 9.2)
    c.drawString(M + 3, 157, "WHAT WE ARE TESTING")
    wrapped(
        c,
        "A familiar recipient lookup paired with an on-chain transfer that remains signed by the sender's wallet.",
        M + 148,
        157,
        PAGE_W - 2 * M - 148,
        9.2,
        INK,
        "Arial",
        12,
    )
    c.showPage()


def tech_tile(c, x, y, w, h, label, value, detail, fill=WHITE):
    card(c, x, y, w, h, fill, LINE, 9)
    c.setFillColor(RED)
    c.rect(x, y + h - 5, w, 5, fill=1, stroke=0)
    mini_label(c, label, x + 15, y + h - 26, NAVY, 7.4)
    c.setFillColor(INK)
    c.setFont("Arial-Bold", 12.2)
    c.drawString(x + 15, y + h - 49, value)
    wrapped(c, detail, x + 15, y + h - 67, w - 30, 8.4, MUTED, "Arial", 10.8)


def page_tech(c):
    common_page(c, 6)
    section_title(c, "04", "TECH STACK", "A small web app, a trusted verification API, and an EVM test network.")
    gap_x, gap_y = 13, 12
    w = (PAGE_W - 2 * M - 2 * gap_x) / 3
    h = 91
    xs = [M, M + w + gap_x, M + 2 * (w + gap_x)]
    ys = [281, 178]
    tiles = [
        ("FRONT END", "React + TypeScript", "Vite app for sign-in, recipient lookup, and the send/review experience.", WHITE),
        ("WALLET & CHAIN", "wagmi + viem", "Connect the wallet, read token balance, and prepare the ERC-20 transfer.", PALE_BLUE),
        ("TRUSTED API", "Node.js", "Validates transfer details and checks the Sepolia transaction and receipt.", WHITE),
        ("RECIPIENT DATA", "Supabase RPC", "Looks up an identifier and its linked recipient profile and wallet.", PALE_RED),
        ("NETWORK", "Ethereum Sepolia", "EVM testnet transfer using a configured ERC-20 test token.", WHITE),
        ("DEMO SESSION", "Local sign-in", "Demo login and display account are local; they are not production identity auth.", PALE_BLUE),
    ]
    for i, (label, value, detail, fill) in enumerate(tiles):
        row, col = divmod(i, 3)
        tech_tile(c, xs[col], ys[row], w, h, label, value, detail, fill)
    c.setFillColor(RED)
    c.setFont("Arial-Bold", 8.3)
    c.drawString(M + 2, 145, "MVP BOUNDARY")
    wrapped(c, "No fiat payout, production authentication, or mainnet. Receive and activity-detail pages remain placeholders; the app runs locally with test tokens.", M + 117, 145, PAGE_W - 2 * M - 117, 9.0, MUTED, "Arial", 11.5)
    c.showPage()


def page_team(c):
    common_page(c, 7)
    c.setFillColor(NAVY)
    c.setFont("Arial-Bold", 28)
    c.drawString(M, PANEL_TOP - 84, "TEAM")
    c.setFillColor(RED)
    c.drawString(M + 90, PANEL_TOP - 84, "MEMBERS")

    card(c, 68, 150, PAGE_W - 136, 257, WHITE, LINE, 12)
    mini_label(c, "Registered team", 96, 373)
    c.setFillColor(NAVY)
    c.setFont("Arial-Bold", 25)
    c.drawString(96, 337, "S.H.I.E.L.D-X")
    c.setFillColor(MUTED)
    c.setFont("Arial", 10)
    c.drawString(96, 315, "CrossPay | cross-border payment prototype")

    c.setStrokeColor(LINE)
    c.line(96, 294, PAGE_W - 96, 294)
    mini_label(c, "Prototype work represented", 96, 272, NAVY, 7.7)

    gap = 12
    x0 = 96
    tile_w = (PAGE_W - 192 - 2 * gap) / 3
    y, h = 190, 60
    roles = [
        ("PRODUCT FLOW", "Recipient-first send and review experience"),
        ("WEB APP", "React interface and wallet integration"),
        ("VERIFICATION", "Sepolia transfer checks and saved status"),
    ]
    for i, (label, detail) in enumerate(roles):
        x = x0 + i * (tile_w + gap)
        card(c, x, y, tile_w, h, PALE_BLUE if i == 1 else WHITE, LINE, 8)
        mini_label(c, label, x + 12, y + 39, RED, 7.0)
        wrapped(c, detail, x + 12, y + 24, tile_w - 24, 7.6, MUTED, "Arial", 9.2)

    c.setFillColor(MUTED)
    c.setFont("Arial", 8.6)
    c.drawCentredString(PAGE_W / 2, 166, "Individual member names and contact details were not included in the supplied project materials.")
    c.showPage()


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(OUT), pagesize=landscape(A4), pageCompression=1)
    c.setTitle("CrossPay | Code Relay 5.0 Round 1 Idea Submission")
    c.setAuthor("S.H.I.E.L.D-X")
    c.setSubject("CrossPay testnet prototype idea submission and walkthrough")
    page_cover(c)
    page_problem(c)
    page_product(c)
    page_walkthrough(c)
    page_unique(c)
    page_tech(c)
    page_team(c)
    c.save()
    print(OUT)


if __name__ == "__main__":
    main()
