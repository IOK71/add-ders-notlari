# -*- coding: utf-8 -*-
"""Şekillerin altına eklenen etkileşimli grafikler (JSXGraph).
Her girdi: şekil etiketi -> (pencere adı, başlık, açıklama)."""

WIDGETS = {
    'fig:dogrultu': ('dogrultu', 'Etkileşimli: doğrultu alanı',
        'Denklemi seçin, \\(P\\) noktasını sürükleyin: \\(P\\)\'den geçen çözüm eğrisi doğrultu alanını izler.'),
    'fig:teklik': ('teklik', 'Etkileşimli: tek bir noktadan sonsuz çözüm',
        '\\(y\'=3y^{2/3}\\), \\(y(0)=0\\) probleminin çözümlerini \\(a\\) ile değiştirin.'),
    'fig:lineer': ('lineer', 'Etkileşimli: genel çözümün yapısı',
        '\\(y\'+y=\\sin x\\) denkleminin genel çözümünde \\(c\\) sabitini değiştirin.'),
    'fig:dikcember': ('dikyorunge', 'Etkileşimli: dik yörüngeler',
        'Bir aile seçin ve \\(P\\) noktasını sürükleyin.'),
    'fig:spiral': ('spiral', 'Etkileşimli: eğik yörüngeler',
        'Orijinden geçen doğruları sabit \\(\\alpha\\) açısıyla kesen eğri.'),
    'fig:clairaut': ('clairaut', 'Etkileşimli: doğru ailesi ve zarfı',
        '\\(c\\) değiştikçe doğru, kırmızı parabole teğet kalarak yuvarlanır.'),
    'fig:sonum': ('sonum', 'Etkileşimli: köklerin çözüme etkisi',
        '\\(y\'\'+b\\,y\'+y=0\\), \\(y(0)=1\\), \\(y\'(0)=0\\): \\(b\\) katsayısını değiştirin.'),
    'fig:rezonans': ('rezonans', 'Etkileşimli: rezonansa yaklaşma',
        'Dış kuvvetin frekansı \\(\\omega\\)\'yı \\(1\\)\'e yaklaştırın.'),
    'fig:airy': ('airy', 'Etkileşimli: seri çözümünün kısmi toplamları',
        'Terim sayısını artırın: polinom, çözüme gittikçe geniş bir aralıkta yapışır.'),
    'fig:legendre': ('legendre', 'Etkileşimli: Legendre polinomları',
        'Dereceyi değiştirin.'),
    'fig:bessel': ('bessel', 'Etkileşimli: Bessel fonksiyonları',
        'Basamağı değiştirin.'),
    'fig:faz': ('fazportresi', 'Etkileşimli: faz portresi',
        'Katsayıları değiştirin ya da hazır bir örnek seçin; özdeğerler ve orijinin türü anında hesaplanır.'),
    'fig:adim': ('adim', 'Etkileşimli: açılıp kapanan kuvvet',
        '\\(y\'\'+y=u_a(t)-u_b(t)\\), \\(y(0)=y\'(0)=0\\).'),
    'fig:ozfonk': ('ozdeger', 'Etkileşimli: özdeğer avı',
        '\\(y(0)=0\\) ile başlayan çözümün \\(x=\\pi\\)\'de de sıfır olması için \\(\\lambda\\) ne olmalı?'),
    'fig:gibbs': ('fourier', 'Etkileşimli: Fourier kısmi toplamları',
        'Fonksiyonu ve terim sayısını seçin.'),
}


def after_figure(label):
    if label not in WIDGETS:
        return ''
    name, title, desc = WIDGETS[label]
    return ('<div class="etkilesim" data-widget="%s"><div class="etk-baslik">%s</div>'
            '<p class="etk-aciklama">%s</p><div class="etk-alan"></div></div>' % (name, title, desc))
