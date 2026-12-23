#!/usr/bin/env python3
"""Build the ORBIT 9.0 buyer documents from the current release evidence.

The PDFs use ReportLab. The HTML/Markdown reading editions contain the same
buyer-facing copy, with a fluid layout for editing and reuse. No network access
or dashboard state change is performed by this script.
"""
from __future__ import annotations

import html
import json
import re
from pathlib import Path

from PIL import Image
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

OUT = Path(__file__).resolve().parents[1]
ASSETS = OUT / "assets"
ROOT = OUT.parent
QA = OUT / ".hosted-qa"
QA.mkdir(parents=True, exist_ok=True)
W, H = A4
M, CW = 42.0, W - 84.0

P = {
    "forest": "#153F34", "ink": "#253D34", "sage": "#637665",
    "mint": "#E9EFE2", "cream": "#F6F6EF", "white": "#FFFFFF",
    "rule": "#D6DFD1", "gold": "#AA9A61", "soft": "#EFF2E9",
    "muted": "#71816E", "dark": "#12372E", "lighttext": "#E7EEDC",
}

for name, file in [
    ("Inter", "Inter_400Regular.ttf"),
    ("Inter-Bold", "Inter_700Bold.ttf"),
    ("Inter-Italic", "Inter_400Regular_Italic.ttf"),
    ("Manrope", "Manrope_400Regular.ttf"),
    ("Manrope-Bold", "Manrope_700Bold.ttf"),
]:
    pdfmetrics.registerFont(TTFont(name, str(ASSETS / file)))
pdfmetrics.registerFontFamily("Inter", normal="Inter", bold="Inter-Bold", italic="Inter-Italic", boldItalic="Inter-Bold")
pdfmetrics.registerFontFamily("Manrope", normal="Manrope", bold="Manrope-Bold", italic="Manrope", boldItalic="Manrope-Bold")


def norm(s: str) -> str:
    return str(s).replace("\u2011", "-").replace("\u2013", "-").replace("\u2014", "-").replace("\u00a0", " ")


def plain(s: str) -> str:
    s = re.sub(r"<br\s*/?>", "\n", s)
    s = re.sub(r"<[^>]+>", "", s)
    return html.unescape(s)


def mdtext(s: str) -> str:
    s = re.sub(r"<b>(.*?)</b>", r"**\1**", s)
    s = re.sub(r"<i>(.*?)</i>", r"*\1*", s)
    s = re.sub(r'<a href="([^"]+)">(.*?)</a>', r"[\2](\1)", s)
    s = re.sub(r"<br\s*/?>", "\n", s)
    return html.unescape(re.sub(r"<[^>]+>", "", s))


class Book:
    def __init__(self, stem: str, title: str, short: str):
        self.stem, self.title, self.short = stem, title, short
        self.c = canvas.Canvas(str(OUT / (stem + ".pdf")), pagesize=A4, pageCompression=1)
        self.c.setTitle(title)
        self.c.setAuthor("ORBIT Hospitality")
        self.c.setSubject("ORBIT Hospitality 9.0 buyer guide - fictional demonstration snapshot 17 December 2026")
        self.c.setCreator("ORBIT Hospitality document source / ReportLab")
        self.page_no = 0
        self.pages: list[dict] = []
        self.blocks: list[dict] = []
        self.page = None

    def color(self, key: str):
        return colors.HexColor(P.get(key, key))

    def rect(self, x, y, w, h, fill="white", stroke=None, radius=10, line=0.6):
        self.c.setFillColor(self.color(fill))
        self.c.setStrokeColor(self.color(stroke or fill))
        self.c.setLineWidth(line)
        if radius:
            self.c.roundRect(x, H-y-h, w, h, radius, stroke=int(bool(stroke)), fill=1)
        else:
            self.c.rect(x, H-y-h, w, h, stroke=int(bool(stroke)), fill=1)

    def rule(self, x, y, w, color="rule", line=0.7):
        self.c.setStrokeColor(self.color(color))
        self.c.setLineWidth(line)
        self.c.line(x, H-y, x+w, H-y)

    def para(self, text, x, y, w, size=10.2, leading=None, color="ink", font="Inter", bold=False, align=TA_LEFT, logical=True, tag="p", role="body"):
        text = norm(text)
        style = ParagraphStyle("p", fontName=font + ("-Bold" if bold and not font.endswith("Bold") else ""), fontSize=size,
            leading=leading or size*1.4, textColor=self.color(color), alignment=align,
            spaceBefore=0, spaceAfter=0, splitLongWords=False, allowWidows=0, allowOrphans=0)
        obj = Paragraph(text, style)
        _, height = obj.wrap(w, H)
        obj.drawOn(self.c, x, H-y-height)
        self.blocks.append({"document":self.stem, "page":self.page_no, "kind":"text", "role":role,
                            "x":round(x,2), "y":round(y,2), "w":round(w,2), "h":round(height,2),
                            "size":size, "text":plain(text)})
        if logical:
            self.page["content"].append({"kind":"text", "tag":tag, "html":text})
        return height

    def label(self, text, x, y, w=CW, color="sage", logical=False):
        return self.para(text.upper(), x, y, w, size=8.1, leading=10.5, color=color, bold=True, logical=logical, tag="h3", role="label")

    def heading(self, eyebrow, title, subtitle="", title_size=27):
        self.label(eyebrow, M, 82)
        ht = self.para(title, M, 105, CW, title_size, title_size*1.15, font="Manrope", bold=True, tag="h1", role="heading")
        if subtitle:
            self.para(subtitle, M, 116+ht, CW, 10.6, 15.1, color="sage", tag="p")
        return 116+ht+(35 if subtitle else 0)

    def logo(self, x=M, y=29, light=False, large=False):
        col = "lighttext" if light else "forest"
        r = 13 if large else 10
        self.c.saveState()
        self.c.setStrokeColor(self.color(col))
        self.c.setLineWidth(0.75)
        self.c.circle(x+r, H-y-r, r, stroke=1, fill=0)
        self.c.translate(x+r, H-y-r)
        self.c.rotate(25)
        self.c.ellipse(-r*1.45, -r*.47, r*1.45, r*.47, stroke=1, fill=0)
        self.c.restoreState()
        self.c.setFillColor(self.color("gold"))
        self.c.circle(x+r+3, H-y+1, 2.3, stroke=0, fill=1)
        self.para("ORBIT", x+2*r+14, y-1, 130, 17 if large else 13, 19, color=col, font="Manrope", bold=True, logical=False, role="brand")
        self.para("H O S P I T A L I T Y", x+2*r+14, y+19 if large else y+18, 150, 5.9, 8, color=col, logical=False, role="brand")

    def new_page(self, section, dark=False, cover=False):
        if self.page_no:
            self.c.showPage()
        self.page_no += 1
        self.page = {"number":self.page_no,"section":section,"content":[]}
        self.pages.append(self.page)
        self.c.bookmarkPage(f"page-{self.page_no}")
        self.c.addOutlineEntry(section, f"page-{self.page_no}", level=0, closed=False)
        self.rect(0,0,W,H,fill="dark" if dark else "cream",radius=0)
        self.logo(light=dark,large=cover)
        self.para(section.upper(), 310, 35, CW-268, 7.6, 10.6, color="lighttext" if dark else "sage", align=2, logical=False, role="running-header")
        self.rule(M, 784, CW, color="sage" if dark else "rule")
        self.para("ORBIT HOSPITALITY  /  " + self.short.upper(), M, 799, CW-45, 6.8, 9.2, color="lighttext" if dark else "sage", logical=False, role="footer")
        self.para(f"{self.page_no:02d}", W-M-30, 796, 30, 10, 13, color="lighttext" if dark else "forest", bold=True, align=2, logical=False, role="footer")

    def image(self, filename, x, y, w, h, alt, crop=None, radius=8, logical=True, caption=None):
        path = ASSETS / filename
        iw, ih = Image.open(path).size
        if crop:
            sx, sy, sw, sh = crop
        else:
            sx, sy, sw, sh = 0,0,iw,ih
        scale = max(w/sw, h/sh)
        dw, dh = iw*scale, ih*scale
        dx = x-sx*scale+(w-sw*scale)/2
        dy = y-sy*scale+(h-sh*scale)/2
        self.c.saveState()
        clip=self.c.beginPath()
        clip.roundRect(x,H-y-h,w,h,radius)
        self.c.clipPath(clip,stroke=0,fill=0)
        self.c.drawImage(str(path),dx,H-dy-dh,dw,dh,mask='auto')
        self.c.restoreState()
        self.blocks.append({"document":self.stem,"page":self.page_no,"kind":"image","file":filename,"x":x,"y":y,"w":w,"h":h,"crop":crop})
        if logical:
            self.page["content"].append({"kind":"image","file":"assets/"+filename,"alt":alt,"caption":caption or alt})

    def source(self, text):
        self.para(text, M, 753, CW, 6.8, 9.5, color="sage", logical=False, role="source")
        self.page["sources"] = plain(text)

    def card(self, x,y,w,h,title,body,fill="white",number=None,logical=True,size=10.0):
        self.rect(x,y,w,h,fill,stroke="rule" if fill=="white" else None)
        tx = x+16
        if number is not None:
            self.rect(x+16,y+16,25,25,"mint",radius=7)
            self.para(str(number),x+16,y+21,25,10.4,13,color="forest",bold=True,align=TA_CENTER,logical=False)
            tx += 36
        self.para(title,tx,y+17,w-(tx-x)-16,13,16,font="Manrope",bold=True,logical=logical,tag="h2")
        self.para(body,x+16,y+49,w-32,size,size*1.4,logical=logical)

    def number_row(self, no, title, body, y, height=62, x=M, w=CW):
        self.rect(x,y,28,28,"mint",radius=8)
        self.para(f"{no:02d}",x,y+7,28,9.5,12,bold=True,align=TA_CENTER,logical=False)
        self.para(title,x+42,y+1,112,11.4,15,font="Manrope",bold=True,tag="h2")
        self.para(body,x+163,y+1,w-163,9.6,13.7)
        self.rule(x+42,y+height-8,w-42)

    def table(self, headers, rows, widths, y, row_h=42, sizes=None):
        xs=[M]
        for w in widths[:-1]: xs.append(xs[-1]+w)
        self.rect(M,y,CW,31,"forest",radius=6)
        for h,x,w in zip(headers,xs,widths):
            self.para(h,x+10,y+9,w-20,8.8,11.5,color="white",bold=True,logical=False)
        cy=y+31
        for i,row in enumerate(rows):
            self.rect(M,cy,CW,row_h,"white" if i%2==0 else "soft",radius=0)
            for j,(v,x,w) in enumerate(zip(row,xs,widths)):
                self.para(v,x+10,cy+9,w-20,(sizes or [9.1]*len(headers))[j],12.8,bold=j==0,logical=False)
            cy+=row_h
        self.page["content"].append({"kind":"table","headers":headers,"rows":rows})
        return cy

    def flow(self, steps, y, height=72):
        gap=8
        n=len(steps)
        sw=(CW-gap*(n-1))/n
        for i,(title,body) in enumerate(steps):
            x=M+i*(sw+gap)
            self.rect(x,y,sw,height,"forest" if i==n-1 else "mint",radius=8)
            self.para(f"{i+1:02d}",x+11,y+9,sw-22,8,11,color="lighttext" if i==n-1 else "sage",bold=True,logical=False)
            self.para(title,x+11,y+25,sw-22,10.0,12.6,color="white" if i==n-1 else "forest",bold=True,logical=False)
            self.para(body,x+11,y+43,sw-22,8.4,11.4,color="lighttext" if i==n-1 else "sage",logical=False)
        self.page["content"].append({"kind":"ordered","items":[f"<b>{a}.</b> {b}" for a,b in steps]})

    def save(self):
        self.c.save()
        self.write_reading_editions()
        return self.blocks

    def write_reading_editions(self):
        md=[f"# {self.title}", "", "Version 9.0 | Prepared 20 December 2026, Asia/Bangkok", "", "Operating snapshot: 17 December 2026. Closed financial data: through 16 December 2026. All hotel examples and figures are fictional demonstration data.", ""]
        articles=[]
        for page in self.pages:
            article=[f'<section class="chapter" id="page-{page["number"]}"><div class="eyebrow">{page["number"]:02d} / {html.escape(page["section"])}</div>']
            md += [f'\n<!-- PDF page {page["number"]}: {page["section"]} -->',""]
            for item in page["content"]:
                if item["kind"]=="text":
                    tag=item["tag"]
                    article.append(f'<{tag}>{item["html"]}</{tag}>')
                    prefix={"h1":"## ","h2":"### ","h3":"#### "}.get(tag,"")
                    md += [prefix+mdtext(item["html"]),""]
                elif item["kind"]=="image":
                    article.append(f'<figure><img src="{item["file"]}" alt="{html.escape(item["alt"])}"><figcaption>{html.escape(item["caption"])}</figcaption></figure>')
                    md += [f'![{item["alt"]}]({item["file"]})',"",item["caption"],""]
                elif item["kind"]=="table":
                    article.append('<div class="table-wrap"><table><thead><tr>'+''.join('<th>'+x+'</th>' for x in item["headers"])+ '</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+x+'</td>' for x in row)+'</tr>' for row in item["rows"])+ '</tbody></table></div>')
                    md += ['| '+' | '.join(item["headers"])+' |','| '+' | '.join('---' for _ in item["headers"])+' |']
                    md += ['| '+' | '.join(mdtext(x).replace('\n','<br>') for x in row)+' |' for row in item["rows"]]
                    md += [""]
                elif item["kind"]=="ordered":
                    article.append('<ol>'+''.join('<li>'+x+'</li>' for x in item["items"])+'</ol>')
                    md += [f'{i+1}. {mdtext(x)}' for i,x in enumerate(item["items"])] + [""]
            if page.get("sources"):
                article.append('<p class="source">'+html.escape(page["sources"])+ '</p>')
                md += ['**Release sources:** '+page["sources"],""]
            article.append('</section>')
            articles.append('\n'.join(article))
        css='''@font-face{font-family:Inter;src:url(assets/Inter_400Regular.ttf)}@font-face{font-family:Inter;src:url(assets/Inter_700Bold.ttf);font-weight:700}@font-face{font-family:Manrope;src:url(assets/Manrope_700Bold.ttf);font-weight:700}*{box-sizing:border-box}body{margin:0;background:#f6f6ef;color:#253d34;font:16px/1.65 Inter,Arial,sans-serif}header{padding:28px 5vw;background:#153f34;color:#fff}.brand{font:700 25px/1.1 Manrope,Arial,sans-serif;letter-spacing:.15em}.strap{font-size:12px;letter-spacing:.13em;color:#d4dec9}main{max-width:960px;margin:0 auto;padding:40px 28px 90px}.doc-meta{border-bottom:1px solid #d6dfd1;padding-bottom:24px;color:#637665}.chapter{padding:36px 0;border-bottom:1px solid #d6dfd1}.eyebrow{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#637665;font-weight:700}h1,h2,h3{font-family:Manrope,Inter,Arial,sans-serif;font-weight:700;line-height:1.2;color:#153f34}h1{font-size:36px;letter-spacing:-.03em;margin:14px 0 22px}h2{font-size:22px;margin:30px 0 12px}h3{font-size:15px}p{margin:12px 0}figure{margin:28px 0;padding:10px;background:white;border:1px solid #d6dfd1;border-radius:16px}figure img{width:100%;max-height:630px;object-fit:contain;display:block;border-radius:8px}figcaption,.source{font-size:12px;color:#637665;margin-top:10px}.table-wrap{overflow:auto;margin:22px 0}table{border-collapse:collapse;width:100%;min-width:580px;font-size:14px}th{background:#153f34;color:white;text-align:left;padding:13px}td{padding:13px;border-bottom:1px solid #d6dfd1;vertical-align:top}tr:nth-child(even){background:#edf1e7}li{padding:5px 0}a{color:#2e624d;text-underline-offset:3px}footer{padding:26px 5vw;background:#153f34;color:#d4dec9;font-size:12px}@media(max-width:600px){main{padding:25px 19px 50px}h1{font-size:29px}body{font-size:15px}}@media print{@page{size:A4;margin:17mm}body{background:white;font-size:10pt}header,footer{background:white;color:#153f34}main{max-width:none;padding:0}.chapter{break-before:page;padding:0;border:0}h1{font-size:24pt}h2{font-size:15pt}figure{break-inside:avoid}figure img{max-height:115mm}table{font-size:8.5pt;min-width:0}.source,figcaption{font-size:7.5pt}}'''
        document='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html.escape(self.title)+'</title><style>'+css+'</style></head><body><header><div class="brand">ORBIT</div><div class="strap">HOSPITALITY / '+html.escape(self.short.upper())+'</div></header><main><p class="doc-meta">Editable reading edition · Version 9.0 · Prepared 20 December 2026, Asia/Bangkok<br>Operating snapshot: 17 December 2026. Closed financial data through 16 December. All hotel examples and figures are fictional.</p>'+ '\n'.join(articles)+'</main><footer>ORBIT Hospitality 9.0 · Reply to the sender or Sascha Gerteis with your property, room count, systems and priority workflow.</footer></body></html>'
        (OUT/(self.stem+'.html')).write_text(document,encoding='utf-8')
        (OUT/(self.stem+'.md')).write_text('\n'.join(md),encoding='utf-8')


def buyer_guide():
    b=Book('ORBIT_Hospitality_Buyer_Guide_9.0','ORBIT Hospitality - Buyer Guide 9.0','Buyer guide 9.0')

    # 01 - Cover
    b.new_page('Buyer guide / Version 9.0',cover=True)
    b.label('A clearer operating picture for your hotel',M,104)
    b.para('See the business.<br/>Move the work forward.',M,129,CW,33.5,39,font='Manrope',bold=True,tag='h1',role='heading')
    b.para('An owner view for decisions. A team workspace for the next step, the right tool and a result that can be reviewed.',M,222,465,12,17.3,color='sage')
    b.rect(M-3,286,CW+6,327,'rule',radius=13)
    b.image('owner-overview.png',M,283,CW,325,'The v9 owner overview with five destinations and a portfolio summary.',crop=(0,0,1440,915),caption='Actual v9 owner interface. Figures shown are fictional demonstration records.')
    b.para('ACTUAL V9 INTERFACE · FICTIONAL DEMONSTRATION DATA',M,620,CW,7.3,10,color='sage',logical=False)
    for x,w,number,label in [(M,158,'2','Focused experiences'),(M+175,158,'12','Department workspaces'),(M+350,161,'71','Page and tool guides')]:
        b.para(number,x,651,w,26,30,font='Manrope',bold=True,logical=False)
        b.para(label,x,686,w,9.3,13,color='sage',logical=False)
    b.para('Explore the experience, then agree a practical pilot for your property.',M,719,CW,9.3,13,logical=True)
    b.page['content'].append({'kind':'ordered','items':['Two focused experiences','Twelve department workspaces','Seventy-one page and tool guides']})
    b.source('Prepared 20 Dec 2026, Asia/Bangkok. Operating snapshot: 17 Dec 2026; financial close: 16 Dec 2026. Sources: dashboard/README.md; media/help/catalog.json. Capture: assets/owner-overview.png.')

    # 02 - proposition
    b.new_page('01 / The proposition')
    b.heading('Designed around the hotel day','Clarity for the owner.<br/>Direction for the team.','ORBIT brings the hotel picture, the responsible person and the next action into a consistent operating experience.')
    b.card(M,226,248,161,'For owners and leaders','Compare the hotel or portfolio. Open the exception, the department result and the supporting record. Keep attention on performance, people and decisions.',fill='white',number='01')
    b.card(M+263,226,248,161,'For managers and staff','Start with the next assignment. See department data and tools directly. Complete checks, record the result and hand it to the named reviewer.',fill='mint',number='02')
    b.label('How the operating loop works',M,414)
    b.flow([('See','Performance and context'),('Decide','Named responsibility'),('Act','Checks and tools'),('Review','Evidence and outcome')],440,85)
    b.para('A practical starting point for a pilot',M,554,CW,17,22,font='Manrope',bold=True,tag='h2')
    b.para('Use one property and a few important journeys to establish how work should move. Agree what each role sees, who can approve, which source system owns the data and what proves the work is finished.',M,589,CW,10.7,15.4)
    b.para('The supplied demonstration uses Harbour City, Azure Bay and Grand Meridian. All three hotel concepts have the same feature set, so the conversation can focus on your operating model and priorities.',M,650,CW,10.3,14.8)
    b.para('<b>Explore the online demos.</b> Open the Owner or Team demo from the website. Native work saves in this browser. Shared accounts and live source connections require a separately configured pilot.',M,704,CW,9.3,13.1)
    b.source('Sources: dashboard/README.md; RELEASE_NOTES.md; server/README.md. The operating loop above explains the supplied interface and workflow design; business outcomes are to be evaluated in your pilot.')

    # 03 - owner navigation
    b.new_page('02 / The owner experience')
    b.heading('Five clear destinations','The hotel picture, without<br/>an operational maze.','Choose All hotels or one property in the top bar, then open the area you need.')
    b.image('owner-overview.png',M,224,CW,215,'Owner overview showing navigation, hotel selector, KPI cards and the first chart.',crop=(0,0,1440,606),caption='Owner overview: five primary destinations, a hotel selector and a shared reporting period.')
    owner_rows=[
        ('Overview','Revenue, operating result, occupancy, guest ratings, attention items and a meeting brief.'),
        ('Hotels','Compare the three concepts; open the property, its manager, model and department picture.'),
        ('Performance','Open department results and clearly visible sections for the underlying records.'),
        ('People','See reporting lines, team coverage and individual profiles in the organization view.'),
        ('Reports','Review and export the available hotel reports for a focused management conversation.'),
    ]
    for i,(title,body) in enumerate(owner_rows):b.number_row(i+1,title,body,461+i*48,height=48)
    b.para('<b>Read the comparison correctly.</b> Use the same period. Group results include shared overhead; a property result is labelled before shared group overhead.',M,710,CW,9.2,12.8)
    b.source('Sources: dashboard/app/v9_owner.js; README.md; RELEASE_NOTES.md. Current clean owner capture: assets/owner-overview.png. Ask ORBIT is record-based; see page 8.')

    # 04 - team navigation
    b.new_page('03 / The team experience')
    b.heading('Four clear destinations','A useful next step,<br/>for every shift.','Four direct destinations on desktop and phone. Managers keep assignments, team workload and reviews close to the team.')
    b.image('team-today-guide.jpg',M,224,300,188,'Final v9 Today screen from its local captioned guide.',caption='Final v9 Today guide poster. The example task is a sales opportunity follow-up.')
    b.rect(M+315,224,196,188,'forest')
    b.para('Learn while doing',M+332,242,162,16,20,color='white',font='Manrope',bold=True,tag='h2')
    b.para('Read the role guide, complete the checks and include what you learned in the task result. The reviewer sees the outcome and handover in the same assignment.',M+332,278,162,10.3,14.6,color='lighttext')
    team_rows=[
        ('Today','Your next task or review, shift, work history, learning guidance, requests and direct tools.'),
        ('My Department','Relevant totals, searchable records and tools. Sales and marketing roles lead with their own focus.'),
        ('Schedule','The next seven days and attendance history; relevant roles also see follow-ups and events.'),
        ('My Team','Your manager and colleagues, or your reporting-team workload. Open Organization chart for reporting lines.'),
    ]
    for i,(title,body) in enumerate(team_rows):b.number_row(i+1,title,body,439+i*49,height=49)
    b.flow([('Open','Read the brief'),('Start','Complete checks'),('Submit','Result + learning'),('Review','Accept or return')],653,76)
    b.source('Sources: dashboard/app/v9_staff.js; app/staff.js; media/help/catalog.json; verification/9.0/staff_task_journey_results.json. Snapshot image: media/help/staff-today.jpg. Reflections are task results, not a separate daily-update record.')

    # 05 - departments
    b.new_page('04 / Department coverage')
    b.heading('Twelve connected areas','The information and tools<br/>each team needs.','The same department capabilities are present across all three demonstration hotels.')
    department_rows=[
        ['Hotel leadership','Cases, approvals, events and projects','Assign, review and follow accountable work'],
        ['Front office & rooms','Reservations, room board and handovers','Guest handovers and response cases'],
        ['Housekeeping','Assigned rooms, supplies and training','Room inspections and recorded exceptions'],
        ['Engineering','Equipment, maintenance plans and meters','Condition checks, parts and handovers'],
        ['Security','Patrols, cameras and incident records','Public-area checks and response cases'],
        ['Food & beverage','Service orders, menu, stock and events','Kitchen controls and event readiness'],
        ['Finance','Invoices, reconciliations and journal','Evidence review and finance checks'],
        ['People & culture','Roster, leave, learning and recruitment','Employee requests and induction checks'],
        ['Sales & marketing','7-stage pipeline, forecast and follow-ups','Quote drafts, enquiries, events and campaigns'],
        ['Purchasing & stores','Stock, orders, receiving and suppliers','Requests, comparisons and receipt evidence'],
        ['Guest services & events','Conversations, reviews and event plans','Guest recovery and event handovers'],
        ['Information technology','Systems, equipment and support cases','Device, approved access and user checks'],
    ]
    b.table(['Department','At-a-glance context','Work tools and next actions'],department_rows,[123,193,195],222,row_h=38,sizes=[8.7,8.7,8.7])
    b.para('Owner Performance also includes energy and water. Staff actions follow the person\'s hotel and role; sensitive work keeps its review and approval steps.',M,721,CW,9.2,12.8)
    b.source('Sources: dashboard/app/v9_staff.js (registers and roleTools); app/v8_operations_model.js; app/v8_marketing.js; app/v9_owner.js. The table summarizes actual supplied modules, not live external connections.')

    # 06 - practical cases
    b.new_page('05 / Three hotel work stories')
    b.heading('Concrete journeys to discuss','From the issue<br/>to a reviewable outcome.','These are illustrative uses of the supplied workflows and fictional records. Your hotel approves the operating procedure and authority.')
    cases=[
        ('01','A room is not ready for the next guest','Front office records the issue. Engineering documents diagnosis and any parts or purchasing need. Housekeeping performs the relevant checks; the authorized independent step releases the room.','The handover retains the hold, evidence, named actions and verification. A completed repair alone does not release a room.'),
        ('02','A group enquiry becomes an event plan','Sales opens the opportunity, next contact and dates. Build a quotation prepares a draft for review. The event-readiness tool records setup, suppliers and client changes with a named reviewer.','The team can follow the commercial context and readiness work. The quotation is not sent, saved as a CRM quote or treated as a confirmed booking.'),
        ('03','A kitchen batch needs attention','Kitchen staff identify the affected batch and record evidence. The controlled case follows quarantine or disposal authority. Stock or purchasing actions and a final verification keep the next shift informed.','The record makes the response and remaining constraints visible. Physical handling follows the hotel\'s approved food procedure.'),
    ]
    for i,(n,title,body,outcome) in enumerate(cases):
        y=226+i*170
        b.rect(M,y,CW,156,'white',stroke='rule')
        b.rect(M+16,y+16,31,31,'mint',radius=8)
        b.para(n,M+16,y+24,31,10,13,bold=True,align=TA_CENTER,logical=False)
        b.para(title,M+61,y+17,CW-79,14.3,18.3,font='Manrope',bold=True,tag='h2')
        b.para(body,M+61,y+49,CW-79,10.0,14.3)
        b.para('<b>What stays visible:</b> '+outcome,M+61,y+110,CW-79,9.2,12.8,color='sage')
    b.source('Sources: dashboard/PROCEDURE_CATALOG.md (retained procedures); server/README.md; app/v8_operations_model.js; app/v9_staff.js. These are example journeys, not evidence of a real hotel deployment.')

    # 07 - help
    b.new_page('06 / Learning and adoption')
    b.heading('Help at the point of use','A small question mark.<br/>A specific answer.','The page, department or selected tool chooses the guide. Staff can read the steps or watch the actual interface.')
    b.image('owner-help.png',M,225,246,202.12,'The owner overview Read guide in its actual v9 dialog.',crop=(250,120,925,760),caption='Read: three focused steps in the current page guide.')
    b.label('Read / Owner overview',M+10,444,226)
    b.image('team-today-guide.jpg',M+263,225,248,155,'An actual captioned Today screen recording poster.',caption='Watch: an actual screen recording, with chapter points and English/Thai captions.')
    b.rect(M+263,393,248,70,'mint')
    b.para('71 guides',M+280,406,214,24,29,font='Manrope',bold=True,logical=False)
    b.para('Pages, departments and tools',M+280,440,214,9.1,12,color='sage',logical=False)
    b.card(M,488,248,151,'Read in the moment','Three concise steps in English or Thai. Return to the same page after reading, with keyboard access and an accessible close action.',size=10.1)
    b.card(M+263,488,248,151,'Watch the workflow','Each guide is an 18-second captioned recording with three chapter points. The videos have no spoken narration; written help remains available.',size=10.1)
    b.para('<b>Build confidence during the pilot.</b> Ask a new user to find their page guide, complete a task, write a useful result and locate the reviewer. Use the searchable <a href="https://orbit-hospitality-experience.aquaverse-3070.chatgpt.site/website/help.html">Read &amp; Watch library</a> for wider exploration.',M,665,CW,10.2,14.6)
    b.para('The clips use representative fictional people and records. Their hotel, role or figures can differ from the current selection.',M,717,CW,9.1,12.7,color='sage')
    b.source('Sources: dashboard/media/help/catalog.json; media/help/README.md; verification/9.0/HELP_QA.md. Read image: assets/owner-help.png. Watch image: final media/help/staff-today.jpg.')

    # 08 - boundaries
    b.new_page('07 / Running ORBIT')
    b.heading('Choose the right starting point','Explore online.<br/>Pilot with your team.','The website opens the owner and team demos directly with fictional records. A shared pilot and live connections are separate implementation steps.')
    b.card(M,226,163,173,'Browser demo','Open the <a href="https://orbit-hospitality-experience.aquaverse-3070.chatgpt.site/owner/">Owner demo</a> or <a href="https://orbit-hospitality-experience.aquaverse-3070.chatgpt.site/team/#/azure/staff?staff=person-0158&amp;tab=today">Team demo</a>. Native work saves in this browser. Explore the fictional role previews.',fill='white',size=9.8)
    b.card(M+174,226,163,173,'Shared pilot','Configure a separate service for named accounts and a common native-work database. Shared access is not active in these public demos.',fill='mint',size=9.8)
    b.card(M+348,226,163,173,'Connected rollout','Agree live data sources, mappings, permissions, reconciliation, hosting and support. Connect each provider within that scope.',fill='white',size=9.8)
    boundaries=[
        ['Native work','Assignments, reviews, cases, checklists, forms, assets, purchasing and marketing drafts save in this browser. Shared work needs a separate pilot.'],
        ['Hotel source data','PMS, sales, finance, HR, marketing and camera source records are fictional snapshots. Shared mode keeps these source modules read-only.'],
        ['Quotation draft','Preview, HTML download and browser printing. Draft state lasts for the page session; download a copy to keep it. It is not sent or saved to a CRM.'],
        ['Assistant and media','Ask ORBIT uses scoped records, calculations and templates; no live LLM is configured. CCTV examples are illustrative public-area media, not live feeds or bedroom monitoring.'],
        ['External actions','Messages, posts, ads, payments, supplier orders and bookings need the agreed external system or scoped connection. A saved plan does not send or publish it.'],
    ]
    b.table(['Area','What the supplied release does'],boundaries,[119,392],423,row_h=51,sizes=[9.0,9.1])
    b.para('These public demos save work in your browser profile. A shared pilot needs a separate service, named authority, HTTPS, backups and operational ownership. No security certification is claimed.',M,720,CW,9.0,12.7)
    b.source('Sources: original v9 release README, server README and release notes. Shared deployment is separate from this public website; see the accompanying source register.')

    # 09 - rollout
    b.new_page('08 / Pilot and implementation')
    b.heading('A pilot with a clear decision','Agree the workflow.<br/>Observe it. Then expand.','Set success criteria before configuration. Phase length and delivery commitments follow the agreed property, data and integration scope.')
    phases=[
        ('01','Discover','Choose a property, sponsor and three priority journeys. Confirm roles, current systems and the authoritative data source.'),
        ('02','Configure','Map people and approvals. Review procedures, language, data access and the shared-service setup. Prepare representative records.'),
        ('03','Pilot','Run the agreed journeys with staff and reviewers. Record friction, missing context and source-data differences.'),
        ('04','Accept and expand','Verify the acceptance evidence, training and ownership. Resolve gaps before adding properties, departments or connections.'),
    ]
    for i,(no,title,body) in enumerate(phases):
        y=224+i*76
        b.rect(M,y,35,35,'forest' if i==3 else 'mint',radius=9)
        b.para(no,M,y+10,35,10,13,color='white' if i==3 else 'forest',bold=True,align=TA_CENTER,logical=False)
        b.para(title,M+51,y+1,CW-51,12.8,17,font='Manrope',bold=True,tag='h2')
        b.para(body,M+51,y+25,CW-51,9.8,14)
    b.para('Suggested pilot acceptance',M,548,CW,16,21,font='Manrope',bold=True,tag='h2')
    accept=[
        '<b>Owner picture:</b> agreed totals reconcile to a sample source; periods and property scope are understood.',
        '<b>Team work:</b> a task moves through checks, result, independent review and reload with its history intact.',
        '<b>Operational handover:</b> one multi-department case preserves evidence, dependencies and approval authority.',
        '<b>Shared operation:</b> named-role access, persistence, backup/restore and key staff devices pass the agreed checks.',
        '<b>Adoption:</b> users can find help and the next action; a hotel owner signs off the procedures and remaining scope.',
    ]
    y=582
    for s in accept:
        b.rect(M,y+4,4,4,'sage',radius=2)
        h=b.para(s,M+14,y,CW-14,9.7,13.8)
        y+=h+8
    b.source('Recommended pilot framework based on the supplied workflows. Release evidence: dashboard/ACCEPTANCE_REPORT.md and verification/9.0/. A pilot evaluates your real process; no ROI or timing guarantee is implied.')

    # 10 - FAQ and CTA
    b.new_page('09 / Next conversation')
    b.heading('From demonstration to your hotel','Start with your property<br/>and the work that matters.','Reply to the sender or Sascha Gerteis. A few practical inputs are enough to make the next discussion concrete.')
    b.rect(M,225,CW,122,'forest')
    b.para('Send four things',M+19,242,CW-38,16,20,color='white',font='Manrope',bold=True,tag='h2')
    b.para('<b>Your property and room count.</b> Single hotel or group.<br/><b>Your current systems.</b> PMS, POS, accounting, HR and key channels.<br/><b>Your priority workflow.</b> What should become simpler first?<br/><b>Your pilot sponsor.</b> Who owns decisions, staff adoption and sign-off?',M+19,273,CW-38,10.3,15.2,color='lighttext')
    b.para('What will the commercial scope include?',M,373,CW,14.2,18.5,font='Manrope',bold=True,tag='h2')
    b.para('Agree properties and departments, named users and roles, data access and read/write needs, configuration, integrations, hosting, training, support expectations and acceptance. Pricing and delivery follow that scope; no price or ongoing service commitment is assumed in this package.',M,402,CW,10.0,14.4)
    faq=[
        ('Does ORBIT replace our PMS?','Treat the demo as an operating and decision layer. Any replacement or system-of-record responsibility must be explicitly scoped.'),
        ('Is this ready for our live hotel data?','It is a working demonstration and implementation starting point. A live rollout needs approved connections, access, hosting, policy and data reconciliation.'),
        ('Will a quote, post or payment go out?','No. The supplied flows prepare or record work. Sending, publication, payment and booking execution require the agreed external system or connection.'),
        ('What about AI and cameras?','The assistant is record-based with no live LLM. Camera examples are illustrative public-area material; this package does not provide bedroom monitoring.'),
    ]
    y=474
    for question,answer in faq:
        b.para(question,M,y,178,9.7,13.5,bold=True,tag='h2')
        h=b.para(answer,M+194,y,CW-194,9.35,13.2)
        b.rule(M,y+max(34,h)+7,CW)
        y+=max(34,h)+19
    b.para('Return to the <a href="https://orbit-hospitality-experience.aquaverse-3070.chatgpt.site/">ORBIT website</a> to open the <a href="https://orbit-hospitality-experience.aquaverse-3070.chatgpt.site/owner/">Owner demo</a>, <a href="https://orbit-hospitality-experience.aquaverse-3070.chatgpt.site/team/#/azure/staff?staff=person-0158&amp;tab=today">Team demo</a> or <a href="https://orbit-hospitality-experience.aquaverse-3070.chatgpt.site/website/help.html">Read &amp; Watch library</a>. The accompanying handover outlines a demonstration route and pilot checklist.',M,701,CW,9.4,13.1)
    b.source('Release sources: dashboard/README.md; RELEASE_NOTES.md; ACCEPTANCE_REPORT.md; server/README.md. Full internal source and screenshot register: ORBIT_Hospitality_Source_Register_9.0.md. Fictional operating snapshot: 17 Dec 2026.')
    return b.save()


def overview():
    b=Book('ORBIT_Hospitality_Overview_9.0','ORBIT Hospitality - Overview 9.0','Overview 9.0')
    b.new_page('A first look / Version 9.0',cover=True)
    b.label('A clear hotel picture. A clear next step.',M,103)
    b.para('Your hotel,<br/>clearly in view.',M,129,CW,37,42,font='Manrope',bold=True,tag='h1',role='heading')
    b.para('ORBIT gives owners a focused picture of performance and gives each team the context, tools and reviewed workflow to move work forward.',M,229,485,12.1,17.5,color='sage')
    b.image('owner-overview.png',M,299,CW,293,'The actual v9 owner overview and portfolio picture.',crop=(0,0,1440,825),caption='Actual v9 owner interface with fictional demonstration figures.')
    b.rect(M,617,248,112,'white',stroke='rule')
    b.rect(M+263,617,248,112,'mint')
    b.para('For owners',M+16,633,216,15.5,20,font='Manrope',bold=True,tag='h2')
    b.para('Overview · Hotels · Performance<br/>People · Reports',M+16,665,216,10.2,15,color='sage')
    b.para('For the team',M+279,633,216,15.5,20,font='Manrope',bold=True,tag='h2')
    b.para('Today · My Department<br/>Schedule · My Team',M+279,665,216,10.2,15,color='sage')
    b.source('Version 9.0. Prepared 20 Dec 2026, Asia/Bangkok. Fictional operating snapshot: 17 Dec; financial close: 16 Dec. Sources: dashboard/README.md; app/v9_owner.js; app/v9_staff.js. Screenshot: assets/owner-overview.png.')

    b.new_page('What to explore / The next step')
    b.heading('One focused evaluation','See it. Try a journey.<br/>Define your pilot.','Explore a concrete hotel workflow, then agree what matters for your property and team.')
    b.image('sales-desk-guide.jpg',M,223,290,181,'The current sales workspace from its final v9 guide.',caption='Current sales guide: opportunity context, follow-ups and tools in the team experience.')
    b.rect(M+305,223,206,181,'forest')
    b.para('12 departments',M+322,242,172,20,24,color='white',font='Manrope',bold=True,tag='h2')
    b.para('71 page and tool guides',M+322,282,172,11,15,color='lighttext',bold=True)
    b.para('The same capabilities across three fictional hotel concepts. English/Thai written help and captioned walkthroughs are included.',M+322,316,172,9.8,13.9,color='lighttext')
    b.para('Three useful conversations to start',M,430,CW,16,21,font='Manrope',bold=True,tag='h2')
    b.para('<b>Room readiness:</b> follow a defect, maintenance, checks and independent release.<br/><b>Sales to event readiness:</b> inspect an opportunity, prepare a quote draft and coordinate the event work.<br/><b>Shift execution:</b> start an assignment, complete its checks, add learning and submit the result to its reviewer.',M,466,CW,10.4,15.2)
    b.para('<b>Try the online demos.</b> Open the <a href="https://orbit-hospitality-experience.aquaverse-3070.chatgpt.site/owner/">Owner demo</a> or <a href="https://orbit-hospitality-experience.aquaverse-3070.chatgpt.site/team/#/azure/staff?staff=person-0158&amp;tab=today">Team demo</a> directly. Native work saves in this browser. Named accounts, shared records and live source connections require a separately configured pilot.',M,550,CW,9.8,14)
    b.para('Fictional data is used throughout. Quotes are unsent session drafts; Ask ORBIT uses records and templates, with no live LLM. Camera examples are illustrative public-area media, without bedroom monitoring.',M,607,CW,9.0,12.7,color='sage')
    b.rect(M,673,CW,66,'forest')
    b.para('Make the next discussion concrete.',M+16,684,CW-32,13.5,18,color='white',font='Manrope',bold=True,tag='h2')
    b.para('Reply to the sender or Sascha Gerteis with your property, room count, current systems and priority workflow.',M+16,708,CW-32,9.8,13.4,color='lighttext')
    b.source('Explore the Owner and Team demos from the ORBIT website. See the Buyer Guide for pilot scope and the source register for release provenance. The website also has the searchable Read & Watch library.')
    return b.save()


if __name__ == '__main__':
    blocks = buyer_guide() + overview()
    (QA/'layout-blocks.json').write_text(json.dumps(blocks,indent=2),encoding='utf-8')
    print('Built two PDFs plus HTML and Markdown reading editions in',OUT)
