#!/usr/bin/env python3
"""Desenha assets/print.png e assets/demo.gif com PIL (sem rede)."""
import os
from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(__file__), "..")
ASSETS = os.path.join(RAIZ, "assets")

PAREDE = (233, 222, 201)
CREME = (244, 236, 217)
BORDA = (201, 180, 140)
ESCURO = (32, 36, 42)
VERDE = (46, 125, 79)
VERMELHO = (198, 47, 36)
LARANJA = (232, 145, 45)
AZUL = (45, 111, 168)
TINTA = (49, 69, 107)


def fonte(tamanho, mono=False, negrito=False):
    nomes = (
        ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]
        if mono else
        ["/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if negrito
         else "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    )
    for nome in nomes:
        if os.path.exists(nome):
            return ImageFont.truetype(nome, tamanho)
    return ImageFont.load_default()


def camera(largura=430, altura=300):
    img = Image.new("RGBA", (largura, altura), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([4, 4, largura - 5, altura - 5], 26, fill=CREME, outline=BORDA, width=4)
    cores = [(214, 69, 65), (232, 145, 45), (232, 200, 50), (63, 158, 95), AZUL]
    for i, cor in enumerate(cores):  # faixa arco-íris
        y0 = 6 + i * (altura - 40) // 5
        d.rectangle([48, y0, 74, y0 + (altura - 40) // 5], fill=cor)
    d.rounded_rectangle([largura - 150, 20, largura - 104, 48], 6, fill=(43, 43, 43))  # visor
    for x in range(largura - 92, largura - 24, 9):  # flash
        d.rectangle([x, 18, x + 6, 52], fill=(253, 246, 216), outline=BORDA)
    cx, cy = largura // 2 + 20, altura // 2 - 14  # lente
    for raio, cor in [(78, (34, 34, 34)), (68, (20, 20, 20)), (52, (23, 58, 82)),
                      (34, AZUL), (18, (159, 212, 232))]:
        d.ellipse([cx - raio, cy - raio, cx + raio, cy + raio], fill=cor)
    d.ellipse([cx - 30, cy - 42, cx - 8, cy - 20], fill=(220, 240, 250))
    d.ellipse([96, altura - 92, 140, altura - 48], fill=VERMELHO, outline=(143, 31, 22), width=3)
    d.text((82, altura - 42), "revelar", font=fonte(14, mono=True), fill=(122, 106, 82))
    d.text((largura - 150, altura - 66), "Snapshot 737", font=fonte(19), fill=(92, 79, 58))
    d.rectangle([4, altura - 26, largura - 5, altura - 5], fill=(28, 28, 28))  # fenda
    d.rounded_rectangle([largura // 4, altura - 17, 3 * largura // 4, altura - 11], 3, fill=(0, 0, 0))
    return img


LINHAS_ANTES = [
    ("  {", None), ('    "cliente": "Marina",', None),
    ('    "itens": [', None), ('      "pão francês",', None),
    ('      "café"', None), ("    ],", None),
    ('  - "pagamento": "pix",', VERMELHO), ('  - "total": 18.5', VERMELHO), ("  }", None),
]
LINHAS_DEPOIS = [
    ("  {", None), ('    "cliente": "Marina",', None),
    ('  + "entrega": "balcão",', VERDE), ('    "itens": [', None),
    ('  +   "bolo de cenoura",', VERDE), ('      "pão francês",', None),
    ('      "café"', None), ("    ],", None),
    ('  ~ "pagamento": "cartão",', LARANJA), ('  ~ "total": 32.9', LARANJA), ("  }", None),
]


def foto(linhas, legenda, carimbo=None, revelacao=1.0, largura=440, altura=430):
    img = Image.new("RGBA", (largura, altura), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rectangle([6, 6, largura - 7, altura - 7], fill=(255, 253, 246), outline=(227, 220, 203), width=2)
    # imagem revelando: de cinza lavado até o escuro final
    fundo = tuple(int(205 + (ESCURO[i] - 205) * revelacao) for i in range(3))
    d.rectangle([22, 22, largura - 23, altura - 92], fill=fundo)
    f = fonte(16, mono=True)
    for i, (texto, cor) in enumerate(linhas):
        y = 36 + i * 27
        if cor and revelacao > 0.75:
            d.rectangle([26, y - 2, largura - 27, y + 22],
                        fill=tuple(int(c * 0.45 + 20) for c in cor))
        tinta = tuple(int(150 + (207 - 150) * revelacao) for _ in range(3))
        d.text((34, y), texto, font=f, fill=tinta if not cor else (255, 235, 220))
    d.rectangle([largura // 2 - 55, -2, largura // 2 + 55, 24], fill=(240, 223, 158, 210))  # fita
    d.text((largura // 2, altura - 58), legenda, font=fonte(21), fill=TINTA, anchor="ma")
    if carimbo:
        selo = Image.new("RGBA", (170, 48), (0, 0, 0, 0))
        sd = ImageDraw.Draw(selo)
        cor = VERDE if carimbo == "APROVADO" else VERMELHO
        sd.rounded_rectangle([3, 3, 167, 45], 5, outline=cor, width=4)
        sd.text((85, 24), carimbo, font=fonte(22, mono=True), fill=cor, anchor="mm")
        selo = selo.rotate(11, expand=True, resample=Image.BICUBIC)
        img.alpha_composite(selo, (largura - 205, altura - 102))
    return img


def print_png():
    img = Image.new("RGB", (1200, 860), PAREDE)
    d = ImageDraw.Draw(img)
    for x in range(13, 1200, 26):
        for y in range(13, 860, 26):
            d.ellipse([x, y, x + 3, y + 3], fill=(217, 201, 168))
    d.text((600, 30), "ARA 737 · Snapshot Testing", font=fonte(36, negrito=True),
           fill=(58, 49, 40), anchor="ma")
    d.text((600, 78), "mudanças inesperadas de saída detectadas na hora",
           font=fonte(20), fill=(122, 106, 82), anchor="ma")
    img.paste(camera(430, 300), (385, 118), camera(430, 300))
    antes = foto(LINHAS_ANTES, "antes — recibo-da-padaria (guardado)", largura=520, altura=400)
    depois = foto(LINHAS_DEPOIS, "depois — saída nova, ainda molhada", "MUDOU!", largura=520, altura=400)
    img.paste(antes.rotate(2, expand=True, resample=Image.BICUBIC), (38, 438),
              antes.rotate(2, expand=True, resample=Image.BICUBIC))
    img.paste(depois.rotate(-1.6, expand=True, resample=Image.BICUBIC), (632, 438),
              depois.rotate(-1.6, expand=True, resample=Image.BICUBIC))
    img.save(os.path.join(ASSETS, "print.png"))


def demo_gif():
    quadros = []
    cam = camera(430, 300)
    for passo in range(16):
        img = Image.new("RGB", (760, 830), PAREDE)
        d = ImageDraw.Draw(img)
        for x in range(13, 760, 26):
            for y in range(13, 830, 26):
                d.ellipse([x, y, x + 3, y + 3], fill=(217, 201, 168))
        d.text((380, 14), "ARA 737 · Snapshot Testing", font=fonte(26, negrito=True),
               fill=(58, 49, 40), anchor="ma")
        # foto saindo da fenda e revelando
        saida = min(1.0, passo / 6)            # quanto já saiu
        revelacao = max(0.0, min(1.0, (passo - 4) / 8))
        carimbo = "MUDOU!" if passo >= 13 else None
        f = foto(LINHAS_DEPOIS, "depois — recibo-da-padaria", carimbo,
                 revelacao=revelacao, largura=430, altura=400)
        visivel = int(400 * saida)
        if visivel > 0:
            # a foto desliza para baixo, saindo da fenda (a câmera cobre o topo)
            img.paste(f, (165, 352 - 400 + visivel), f)
        img.paste(cam, (165, 58), cam)
        if passo >= 13:
            d.text((380, 786), "+2 adições · ~2 alterações · aprovar ou rejeitar?",
                   font=fonte(17, mono=True), fill=(58, 49, 40), anchor="ma")
        quadros.append(img)
    quadros[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=170, loop=0)


if __name__ == "__main__":
    os.makedirs(ASSETS, exist_ok=True)
    print_png()
    demo_gif()
    print("assets gerados: print.png, demo.gif")
