# Adi Diferansiyel Denklemler — Ders Notları (I. ve II. Dönem)

Prof. Dr. İ. Onur Kıymaz · Kırşehir Ahi Evran Üniversitesi, Fen Edebiyat Fakültesi, Matematik Bölümü

**Site:** https://iok71.github.io/add-ders-notlari/

Bu depo, ders notlarının ve çözümlü alıştırmaların LaTeX kaynaklarını ve bunlardan web sitesini
üreten araçları içerir. Yapı, KTD ders notlarıyla aynıdır.

## Klasörler
- `kaynak/kitap/`: ders notları (ana dosya `adn.tex`; bölümler `bolumler/bolumNN.tex`)
- `kaynak/uygulama/`: Çözümlü Alıştırmalar (ana dosya `adn-cozumler.tex`)
- `araclar/`: LaTeX → web dönüştürücüsü; etkileşimli grafikler `assets/etkilesim.js` ve `widgets.py`

## PDF üretmek (TeX Live, LuaLaTeX)
1. `cd kaynak/kitap && latexmk adn.tex`
2. `cd ../uygulama && python3 ana-etiketler.py && python3 cozum-uret.py && latexmk adn-cozumler.tex`

Çözümler `kaynak/uygulama/cozum-src/NN.txt` dosyalarında yazılıdır; `cozum-uret.py`, soru metnini
ana kitaptan alarak `bolumler/cozumNN.tex` dosyalarını üretir. Düzeltmeyi `cozum-src` içinde yapın;
`cozumNN.tex` her üretimde yeniden yazılır.

## Web sitesi
`main` dalında `kaynak/` ya da `araclar/` değişince GitHub Actions siteyi kendiliğinden yeniden üretip
yayınlar. Durum, deponun **Actions** sekmesinde görülür. Hata olursa önceki sürüm yayında kalır.

### Bilgisayarda üretmek
MathJax 3.2.2 ve JSXGraph paketleri `/tmp/libs/mj` ve `/tmp/libs/jx` altında açılmış olmalıdır
(npm: `mathjax@3.2.2`, `jsxgraph`). Ayrıca pandoc ve pdftocairo gerekir. Önce iki kitabı derleyin, sonra:

    python3 araclar/build.py kaynak/kitap kaynak/uygulama cikti
