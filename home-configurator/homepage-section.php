<?php
/* IDEARE: the same SVG cards are used on the homepage and in Services. */
$ideareStudioEmbedded = ($ideareStudioEmbedded ?? false) === true;
$ideareStudioTag = $ideareStudioEmbedded ? 'div' : 'section';
$ideareStudioPrefix = $ideareStudioEmbedded ? ($customerRoot ?? '../../') : '';
?>
<<?= $ideareStudioTag ?> class="<?= $ideareStudioEmbedded ? 'sx-embedded-studio' : 'section home-section home-designer' ?>" id="cabinet-designer" aria-labelledby="hc-studio-title">
<style>
/* Design studio landing only: keep all editor styles and other homepage sections intact. */
#cabinet-designer {
    --hc-gutter: clamp(22px, 3.6vw, 76px);
    --hc-gap: clamp(16px, 2vw, 34px);
    --hc-panel-surface: #e9e0d3;
    --hc-line: #cdbfae;
    --hc-text: #29231d;
    --hc-muted: #66594b;
    --hc-accent: #785737;
    --hc-signature: #ac8054;
    --hc-art-line: #74634e;
    --hc-art-ground: #d7cbb8;
    --hc-art-light: #f2eadd;
    --hc-art-mid: #dfd0ba;
    --hc-art-side: #bba589;
    --hc-art-wood: #a88c6b;
    --hc-art-wood-light: #c7ae8d;
    --hc-art-glass: #a4b2ad;
    --hc-art-water: #9bb7b5;
    --hc-art-green: #85907a;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    min-height: calc(100vh - var(--ideare-nav-height, 70px) - 1px);
    min-height: calc(100svh - var(--ideare-nav-height, 70px) - 1px);
    padding: clamp(24px, 3.5vh, 48px) 0 clamp(26px, 4vh, 52px);
    scroll-margin-top: 0;
}
html[data-theme="dark"] #cabinet-designer {
    --hc-panel-surface: #302a24;
    --hc-line: #554a3d;
    --hc-text: #f3e9dc;
    --hc-muted: #d2c4b1;
    --hc-accent: #e2bd92;
    --hc-art-line: #6e5b46;
    --hc-art-ground: #584d40;
    --hc-art-light: #e6d7c2;
    --hc-art-mid: #c9b394;
    --hc-art-side: #9c8265;
    --hc-art-wood: #8e7052;
    --hc-art-wood-light: #b49673;
    --hc-art-glass: #8a9c99;
    --hc-art-water: #739d9c;
    --hc-art-green: #78866d;
}
#cabinet-designer .hc-studio-wrap.site-wrap {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: clamp(18px, 3vh, 32px);
    width: calc(100% - var(--hc-gutter) * 2);
    max-width: 1840px;
    margin: 0 auto;
    min-width: 0;
}
#cabinet-designer .hc-studio-heading {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px 30px;
}
#cabinet-designer .hc-studio-kicker {
    color: var(--hc-accent);
    font: 600 11px/1.45 var(--font-mono, monospace) !important;
    letter-spacing: .16em;
    text-transform: uppercase;
    margin: 0;
}
#cabinet-designer .hc-home-title {
    font-size: clamp(38px, 4.5vw, 82px);
    font-weight: 700;
    line-height: 1.04;
    letter-spacing: -.055em;
    margin: 8px 0 0;
    color: var(--ink, var(--hc-text));
}
#cabinet-designer .hc-home-title em {
    font-family: 'Fraunces', Georgia, serif !important;
    font-style: italic;
    font-weight: 550;
    color: var(--hc-signature);
    letter-spacing: -.045em;
}
#cabinet-designer .hc-studio-note {
    color: var(--muted, var(--hc-muted));
    font-size: clamp(12px, 1.05vw, 16px);
    margin: 0 0 5px;
    text-align: right;
    max-width: 250px;
}
#cabinet-designer .hc-home-grid {
    display: grid;
    flex: 1 1 auto;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--hc-gap);
    align-items: stretch;
    min-width: 0;
}
#cabinet-designer .hc-home-card {
    position: relative;
    display: grid;
    grid-template-rows: minmax(185px, 1fr) auto auto;
    gap: clamp(10px, 1.5vh, 18px);
    min-width: 0;
    padding: clamp(18px, 2.3vw, 40px);
    background: var(--hc-panel-surface);
    color: var(--hc-text);
    border: 1px solid var(--hc-line);
    border-radius: 10px;
    text-decoration: none;
    isolation: isolate;
    transition: border-color .25s ease, background-color .25s ease;
}
#cabinet-designer .hc-home-art {
    position: relative;
    min-height: clamp(185px, 31vh, 360px);
    min-width: 0;
    display: grid;
    place-items: center;
}
#cabinet-designer .hc-home-art svg {
    display: block;
    position: absolute;
    inset: 0;
    margin: auto;
    width: 96%;
    height: 94%;
    max-width: none;
    max-height: none;
    overflow: visible;
    transition: transform .45s cubic-bezier(.2,.8,.2,1);
}
#cabinet-designer .hc-panel-copy { display: grid; gap: 6px; min-width: 0; align-content: start; }
#cabinet-designer .hc-panel-copy h3 {
    font-size: clamp(26px, 3.1vw, 52px);
    font-weight: 650;
    line-height: 1.08;
    letter-spacing: -.045em;
    color: var(--hc-text);
    margin: 0;
}
#cabinet-designer .hc-panel-copy p {
    margin: 0;
    color: var(--hc-muted);
    font-size: clamp(13px, 1.05vw, 17px);
    line-height: 1.6;
    max-width: 58ch;
}
#cabinet-designer .hc-panel-action {
    border-top: 1px solid var(--hc-line);
    padding-top: clamp(10px, 1.5vh, 18px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    color: var(--hc-accent);
    font-size: clamp(14px, 1.1vw, 18px);
    font-weight: 750;
    min-height: 44px;
}
#cabinet-designer .hc-panel-arrow { width: 25px; height: 25px; flex: 0 0 25px; transition: transform .25s ease; }
#cabinet-designer .hc-home-card:focus-visible { outline: 2px solid var(--hc-accent); outline-offset: 4px; }
@media (hover: hover) and (pointer: fine) {
    #cabinet-designer .hc-home-card:hover { border-color: var(--hc-accent); }
    #cabinet-designer .hc-home-card:hover .hc-home-art svg { transform: scale(1.035); }
    #cabinet-designer .hc-home-card:hover .hc-panel-arrow { transform: translate(3px, -3px); }
}
/* Smaller desktop windows: keep the visual and all text visible, never clip. */
@media (min-width: 768px) and (max-height: 740px) {
    #cabinet-designer { padding-block: 20px 24px; }
    #cabinet-designer .hc-studio-wrap { gap: 16px; }
    #cabinet-designer .hc-home-title { font-size: clamp(36px, 4vw, 60px); }
    #cabinet-designer .hc-home-card { padding: clamp(16px, 1.8vw, 28px); gap: 10px; }
    #cabinet-designer .hc-home-art { min-height: 180px; }
    #cabinet-designer .hc-panel-copy h3 { font-size: clamp(25px, 2.8vw, 40px); }
}
@media (max-width: 900px) { #cabinet-designer { --ideare-nav-height: 64px; } }
@media (max-width: 767px), (max-width: 900px) and (orientation: portrait) {
    #cabinet-designer { --hc-gutter: 18px; min-height: calc(100svh - 65px); padding-block: 28px 36px; }
    #cabinet-designer .hc-studio-wrap.site-wrap { max-width: 620px; gap: 20px; }
    #cabinet-designer .hc-studio-heading { display: block; }
    #cabinet-designer .hc-home-title { font-size: clamp(34px, 8vw, 56px); }
    #cabinet-designer .hc-studio-note { text-align: left; margin-top: 10px; max-width: none; }
    #cabinet-designer .hc-home-grid { grid-template-columns: minmax(0, 1fr); gap: 16px; }
    #cabinet-designer .hc-home-card { padding: 20px; grid-template-rows: minmax(190px, 1fr) auto auto; }
    #cabinet-designer .hc-home-art { min-height: clamp(190px, 52vw, 290px); }
    #cabinet-designer .hc-panel-copy h3 { font-size: clamp(28px, 6.5vw, 40px); }
}
@media (prefers-reduced-motion: reduce) {
    #cabinet-designer .hc-home-card, #cabinet-designer .hc-home-art svg, #cabinet-designer .hc-panel-arrow { transition: none; }
    #cabinet-designer .hc-home-card:hover .hc-home-art svg, #cabinet-designer .hc-home-card:hover .hc-panel-arrow { transform: none; }
}
</style>
<!-- IDEARE LABEL CLEANUP 20261202 -->
<div class="site-wrap hc-studio-wrap<?= $ideareStudioEmbedded ? '' : ' home-reveal' ?>">
    <header class="hc-studio-heading">
        <div>
            <p class="eyebrow hc-studio-kicker">Interactive design studio</p>
            <h2 class="hc-home-title" id="hc-studio-title"><?php if ($ideareStudioEmbedded): ?>Visualize your project in 3D.<?php else: ?>Make your ideas <em>yours.</em><?php endif; ?></h2>
        </div>
    </header>
    <div class="hc-home-grid">
        <a class="hc-home-card hc-home-card--home" href="<?= htmlspecialchars($ideareStudioPrefix, ENT_QUOTES, 'UTF-8') ?>home-configurator/build.php" aria-labelledby="hc-home-name hc-home-action" aria-describedby="hc-home-description">
            <div class="hc-home-art" aria-hidden="true">
                <!-- Original, lightweight architectural illustration; no external images or live 3D runtime. -->
                <svg viewBox="0 -25 640 380" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false" preserveAspectRatio="xMidYMid meet">
                    <polygon points="197.1,84.1 628.7,239.5 442.3,344.1 10.7,188.7" fill="var(--hc-art-line)" stroke="none" stroke-width="0.8" stroke-linejoin="round"  opacity=".10"/>
                    <polygon points="606.7,227.4 436.5,322.9 436.5,313.7 606.7,218.3" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="29.8,176.4 436.5,322.9 436.5,313.7 29.8,167.3" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="200.0,71.9 606.7,218.3 436.5,313.7 29.8,167.3" fill="var(--hc-art-ground)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="201.4,81.6 584.9,219.7 435.1,303.7 51.7,165.6" fill="var(--hc-art-ground)" stroke="none" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="123.0,149.1 375.3,240.0 337.9,261.0 85.6,170.1" fill="var(--hc-art-light)" stroke="none" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="130.5,151.6 93.0,172.6" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="151.2,159.1 113.8,180.1" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="172.0,166.6 134.5,187.6" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="192.7,174.1 155.3,195.1" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="213.5,181.5 176.0,202.5" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="234.2,189.0 196.8,210.0" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="255.0,196.5 217.5,217.5" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="275.7,203.9 238.3,224.9" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="296.5,211.4 259.0,232.4" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="317.2,218.9 279.8,239.9" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="338.0,226.3 300.5,247.3" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="358.7,233.8 321.3,254.8" fill="none" stroke="var(--hc-art-side)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="466.7,189.8 376.8,240.2 376.8,233.6 466.7,183.2" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="144.4,156.5 376.8,240.2 376.8,233.6 144.4,149.9" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="234.3,99.5 466.7,183.2 376.8,233.6 144.4,149.9" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="448.9,182.4 372.7,225.2 372.7,165.4 448.9,122.7" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="162.7,149.6 372.7,225.2 372.7,165.4 162.7,89.8" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="238.9,47.1 448.9,122.7 372.7,165.4 162.7,89.8" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="170.9,145.2 214.9,161.0 214.9,119.5 170.9,103.7" fill="var(--hc-art-glass)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="192.8,153.1 192.8,111.6" fill="none" stroke="var(--hc-art-line)" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="173.2,111.3 212.2,125.3" fill="none" stroke="var(--hc-art-light)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="220.7,163.1 265.5,179.2 265.5,137.7 220.7,121.6" fill="var(--hc-art-glass)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="243.0,171.2 243.0,129.7" fill="none" stroke="var(--hc-art-line)" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="223.0,129.2 262.9,143.6" fill="none" stroke="var(--hc-art-light)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="299.5,191.5 363.4,214.5 363.4,173.0 299.5,150.0" fill="var(--hc-art-glass)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="331.4,203.0 331.4,161.5" fill="none" stroke="var(--hc-art-line)" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="301.9,157.6 360.8,178.8" fill="none" stroke="var(--hc-art-light)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="269.6,188.3 292.8,196.6 292.8,147.6 269.6,139.3" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="271.9,188.4 271.9,140.3" fill="none" stroke="var(--hc-art-line)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="276.1,189.9 276.1,141.7" fill="none" stroke="var(--hc-art-line)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="280.2,191.4 280.2,143.2" fill="none" stroke="var(--hc-art-line)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="284.4,192.9 284.4,144.7" fill="none" stroke="var(--hc-art-line)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="288.5,194.4 288.5,146.2" fill="none" stroke="var(--hc-art-line)" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="442.3,177.2 418.5,190.5 418.5,154.8 442.3,141.5" fill="var(--hc-art-glass)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="430.5,183.9 430.5,148.2" fill="none" stroke="var(--hc-art-line)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="411.7,194.4 380.4,211.9 380.4,176.2 411.7,158.7" fill="var(--hc-art-glass)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="396.2,203.2 396.2,167.5" fill="none" stroke="var(--hc-art-line)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="461.2,125.2 375.4,173.3 375.4,166.6 461.2,118.5" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="150.5,92.3 375.4,173.3 375.4,166.6 150.5,85.7" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="236.2,37.6 461.2,118.5 375.4,166.6 150.5,85.7" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="422.3,112.1 361.7,146.0 361.7,91.3 422.3,57.3" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="191.6,84.8 361.7,146.0 361.7,91.3 191.6,30.0" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="252.1,-4.0 422.3,57.3 361.7,91.3 191.6,30.0" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="200.6,79.0 290.2,111.3 290.2,75.6 200.6,43.3" fill="var(--hc-art-glass)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="222.8,87.2 222.8,51.5" fill="none" stroke="var(--hc-art-line)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="245.2,95.2 245.2,59.5" fill="none" stroke="var(--hc-art-line)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="267.7,103.3 267.7,67.6" fill="none" stroke="var(--hc-art-line)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="301.0,118.5 351.6,136.7 351.6,92.7 301.0,74.5" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="303.3,119.5 303.3,75.5" fill="none" stroke="var(--hc-art-line)" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="308.3,121.3 308.3,77.3" fill="none" stroke="var(--hc-art-line)" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="313.3,123.1 313.3,79.1" fill="none" stroke="var(--hc-art-line)" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="318.3,124.8 318.3,80.9" fill="none" stroke="var(--hc-art-line)" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="323.3,126.6 323.3,82.6" fill="none" stroke="var(--hc-art-line)" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="328.2,128.4 328.2,84.4" fill="none" stroke="var(--hc-art-line)" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="333.2,130.2 333.2,86.2" fill="none" stroke="var(--hc-art-line)" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="338.2,132.0 338.2,88.0" fill="none" stroke="var(--hc-art-line)" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="343.2,133.8 343.2,89.8" fill="none" stroke="var(--hc-art-line)" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="348.2,135.6 348.2,91.6" fill="none" stroke="var(--hc-art-line)" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="415.0,103.9 375.5,126.0 375.5,94.5 415.0,72.3" fill="var(--hc-art-glass)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="395.4,115.0 395.4,83.5" fill="none" stroke="var(--hc-art-line)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="432.9,56.7 363.4,95.6 363.4,89.8 432.9,50.9" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="181.7,30.2 363.4,95.6 363.4,89.8 181.7,24.4" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="251.1,-14.5 432.9,50.9 363.4,89.8 181.7,24.4" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="252.3,-9.3 420.8,51.4 362.2,84.2 193.8,23.6" fill="var(--hc-art-mid)" stroke="var(--hc-art-side)" stroke-width="0.65" stroke-linejoin="round" />
                    <polygon points="292.1,121.6 278.5,129.3 278.5,126.8 292.1,119.1" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="174.8,91.9 278.5,129.3 278.5,126.8 174.8,89.4" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="188.4,81.8 292.1,119.1 278.5,126.8 174.8,89.4" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="176.3,90.1 276.7,126.2 276.7,110.5 176.3,74.3" fill="var(--hc-art-glass)" stroke="var(--hc-art-line)" stroke-width="0.7" stroke-linejoin="round"  fill-opacity=".55"/>
                    <polyline points="176.1,90.2 176.1,74.4" fill="none" stroke="var(--hc-art-line)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="209.3,102.2 209.3,86.4" fill="none" stroke="var(--hc-art-line)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="242.5,114.1 242.5,98.3" fill="none" stroke="var(--hc-art-line)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="276.5,126.4 276.5,110.6" fill="none" stroke="var(--hc-art-line)" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="502.0,253.3 434.0,291.5 434.0,288.2 502.0,250.0" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="351.0,261.6 434.0,291.5 434.0,288.2 351.0,258.3" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="419.0,220.1 502.0,250.0 434.0,288.2 351.0,258.3" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="420.5,226.7 486.9,250.7 432.5,281.2 366.1,257.3" fill="var(--hc-art-water)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="414.2,232.4 474.7,254.2" fill="none" stroke="#d9e6df" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity=".65"/>
                    <polyline points="405.3,237.3 465.9,259.1" fill="none" stroke="#d9e6df" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity=".65"/>
                    <polyline points="396.5,242.3 457.1,264.1" fill="none" stroke="#d9e6df" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity=".65"/>
                    <polyline points="387.6,247.2 448.2,269.1" fill="none" stroke="#d9e6df" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity=".65"/>
                    <polyline points="378.8,252.2 439.4,274.0" fill="none" stroke="#d9e6df" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" opacity=".65"/>
                    <polygon points="232.7,216.6 265.0,228.2 259.6,231.3 227.2,219.6" fill="var(--hc-art-side)" stroke="none" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="225.2,220.8 257.5,232.4 252.1,235.5 219.7,223.8" fill="var(--hc-art-side)" stroke="none" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="217.7,225.0 250.0,236.6 244.6,239.7 212.2,228.0" fill="var(--hc-art-side)" stroke="none" stroke-width="0.8" stroke-linejoin="round" />
                    <g id="ideare-ground-planter-a" transform="translate(-86.3 49.3)">
                    <polygon points="213.1,96.6 199.5,104.3 199.5,100.1 213.1,92.5" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="180.4,97.4 199.5,104.3 199.5,100.1 180.4,93.3" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="194.0,85.6 213.1,92.5 199.5,100.1 180.4,93.3" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="196.3,92.7 196.3,71.1" fill="none" stroke="var(--hc-art-line)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    <ellipse cx="196.3" cy="68.6" rx="13" ry="17" fill="var(--hc-art-green)" stroke="var(--hc-art-line)" stroke-width=".7"/>
                    <polyline points="196.3,76.9 196.3,63.7" fill="none" stroke="var(--hc-art-line)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/>
                    </g>
                    <g id="ideare-ground-planter-b" transform="translate(-110 52.3)">
                    <polygon points="193.8,116.6 180.2,124.3 180.2,120.1 193.8,112.5" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="161.1,117.4 180.2,124.3 180.2,120.1 161.1,113.3" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="174.7,105.6 193.8,112.5 180.2,120.1 161.1,113.3" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="177.0,112.7 177.0,91.1" fill="none" stroke="var(--hc-art-line)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    <ellipse cx="177.0" cy="88.7" rx="13" ry="17" fill="var(--hc-art-green)" stroke="var(--hc-art-line)" stroke-width=".7"/>
                    <polyline points="177.0,97.0 177.0,83.7" fill="none" stroke="var(--hc-art-line)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/>
                    </g>
                    <polygon points="562.8,223.8 549.2,231.4 549.2,227.3 562.8,219.6" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="530.1,224.6 549.2,231.4 549.2,227.3 530.1,220.4" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="543.7,212.8 562.8,219.6 549.2,227.3 530.1,220.4" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="546.0,219.9 546.0,198.3" fill="none" stroke="var(--hc-art-line)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    <ellipse cx="546.0" cy="195.8" rx="13" ry="17" fill="var(--hc-art-green)" stroke="var(--hc-art-line)" stroke-width=".7"/>
                    <polyline points="546.0,204.1 546.0,190.8" fill="none" stroke="var(--hc-art-line)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/>
                    <polyline points="19.6,173.0 426.3,319.5" fill="none" stroke="var(--hc-art-line)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="23.7,170.8 15.6,175.3" fill="none" stroke="var(--hc-art-line)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="430.4,317.2 422.3,321.7" fill="none" stroke="var(--hc-art-line)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                </svg>
            </div>
            <div class="hc-panel-copy">
                <h3 id="hc-home-name">Home Configurator</h3>
                <p id="hc-home-description">Build in interactive 3D, draw walls, add floors and swimming pools, and explore finishes before your consultation.</p>
            </div>
            <div class="hc-panel-action"><span id="hc-home-action">Build your home</span><svg class="hc-panel-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg></div>
        </a>
        <a class="hc-home-card hc-home-card--cabinet" href="<?= htmlspecialchars($ideareStudioPrefix, ENT_QUOTES, 'UTF-8') ?>cabinet-designer/cabinet-designer.php" aria-labelledby="hc-cabinet-name hc-cabinet-action" aria-describedby="hc-cabinet-description">
            <div class="hc-home-art" aria-hidden="true">
                <svg viewBox="60 25 513 317" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false" preserveAspectRatio="xMidYMid meet">
                    <polygon points="152.8,241.6 562.0,286.6 485.5,330.5 76.3,285.5" fill="var(--hc-art-line)" stroke="none" stroke-width="0.8" stroke-linejoin="round"  opacity=".1"/>
                    <polygon points="553.9,280.0 483.1,320.6 483.1,313.2 553.9,272.5" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="83.2,276.6 483.1,320.6 483.1,313.2 83.2,269.2" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="154.0,228.6 553.9,272.5 483.1,313.2 83.2,269.2" fill="var(--hc-art-ground)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="543.9,273.2 538.9,276.1 538.9,81.7 543.9,78.8" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="153.9,233.7 538.9,276.1 538.9,81.7 153.9,39.4" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="158.9,36.5 543.9,78.8 538.9,81.7 153.9,39.4" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="156.5,156.9 536.0,198.7" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="156.5,143.9 536.0,185.6" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="156.5,130.9 536.0,172.6" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="156.5,117.9 536.0,159.6" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="156.5,104.8 536.0,146.6" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="166.7,159.0 166.7,105.0" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="198.4,162.5 198.4,108.5" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="230.0,165.9 230.0,112.0" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="261.6,169.4 261.6,115.5" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="293.2,172.9 293.2,118.9" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="324.8,176.4 324.8,122.4" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="356.5,179.8 356.5,125.9" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="388.1,183.3 388.1,129.4" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="419.7,186.8 419.7,132.9" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="451.3,190.3 451.3,136.3" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="482.9,193.8 482.9,139.8" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="514.6,197.2 514.6,143.3" fill="none" stroke="var(--hc-art-side)" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polygon points="528.9,275.4 487.8,299.0 487.8,289.7 528.9,266.1" fill="var(--hc-art-line)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="121.4,258.7 487.8,299.0 487.8,289.7 121.4,249.4" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="162.5,225.8 528.9,266.1 487.8,289.7 121.4,249.4" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="533.3,266.2 488.4,291.9 488.4,230.5 533.3,204.8" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="114.5,250.8 488.4,291.9 488.4,230.5 114.5,189.4" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="159.4,163.7 533.3,204.8 488.4,230.5 114.5,189.4" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="116.3,249.2 172.1,255.4 172.1,197.7 116.3,191.6" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="157.0,204.5 165.4,205.5" fill="none" stroke="var(--hc-art-line)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="173.9,255.6 229.7,261.7 229.7,204.0 173.9,197.9" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="214.7,210.9 223.0,211.8" fill="none" stroke="var(--hc-art-line)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="231.6,261.9 289.2,268.2 289.2,250.6 231.6,244.2" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="252.8,251.3 267.7,253.0" fill="none" stroke="var(--hc-art-line)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="231.6,242.4 289.2,248.7 289.2,231.0 231.6,224.7" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="252.8,231.8 267.7,233.4" fill="none" stroke="var(--hc-art-line)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="231.6,222.8 289.2,229.2 289.2,210.6 231.6,204.2" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="252.8,211.4 267.7,213.0" fill="none" stroke="var(--hc-art-line)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="291.1,268.4 350.6,275.0 350.6,217.3 291.1,210.8" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="335.6,224.2 343.9,225.1" fill="none" stroke="var(--hc-art-line)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="352.5,275.2 415.7,282.2 415.7,264.5 352.5,257.5" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="376.5,264.9 391.4,266.6" fill="none" stroke="var(--hc-art-line)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="352.5,255.7 415.7,262.6 415.7,245.0 352.5,238.0" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="376.5,245.4 391.4,247.1" fill="none" stroke="var(--hc-art-line)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="352.5,236.1 415.7,243.1 415.7,224.5 352.5,217.5" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="376.5,225.0 391.4,226.6" fill="none" stroke="var(--hc-art-line)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="417.6,282.4 486.4,289.9 486.4,232.3 417.6,224.7" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="471.3,239.1 479.7,240.0" fill="none" stroke="var(--hc-art-line)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="537.6,204.8 488.9,232.8 488.9,228.1 537.6,200.2" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="107.6,190.8 488.9,232.8 488.9,228.1 107.6,186.2" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="156.3,158.2 537.6,200.2 488.9,228.1 107.6,186.2" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="191.7,172.7 267.9,181.0 247.1,193.0 170.8,184.6" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="193.8,174.3 260.8,181.7 245.0,190.8 178.0,183.4" fill="var(--hc-art-glass)" stroke="var(--hc-art-line)" stroke-width="0.7" stroke-linejoin="round" />
                    <polyline points="232.6,175.2 232.6,159.4 227.6,159.5 221.9,167.4" fill="none" stroke="var(--hc-art-line)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="391.7,193.3 467.0,201.6 442.3,215.7 367.0,207.4" fill="var(--hc-art-line)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="408.9,199.6 407.5,200.3 405.7,200.8 403.6,201.2 401.3,201.4 399.1,201.5 397.0,201.4 395.3,201.1 393.9,200.6 393.1,200.0 392.8,199.4 393.1,198.7 394.0,198.0 395.4,197.4 397.2,196.8 399.3,196.4 401.6,196.2 403.8,196.2 405.9,196.3 407.7,196.6 409.0,197.0 409.8,197.6 410.1,198.3 409.8,199.0 408.9,199.6" fill="none" stroke="var(--hc-art-mid)" stroke-width="0.75" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="450.7,204.2 449.3,204.9 447.5,205.4 445.4,205.8 443.2,206.0 441.0,206.1 438.9,206.0 437.1,205.7 435.8,205.2 434.9,204.6 434.6,204.0 435.0,203.3 435.9,202.6 437.3,202.0 439.1,201.4 441.2,201.0 443.4,200.8 445.7,200.8 447.7,200.9 449.5,201.2 450.9,201.6 451.7,202.2 452.0,202.9 451.6,203.6 450.7,204.2" fill="none" stroke="var(--hc-art-mid)" stroke-width="0.75" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="398.1,205.8 396.7,206.4 394.9,207.0 392.8,207.4 390.6,207.6 388.4,207.6 386.3,207.5 384.5,207.2 383.1,206.8 382.3,206.2 382.0,205.5 382.4,204.9 383.3,204.2 384.7,203.5 386.5,203.0 388.6,202.6 390.8,202.4 393.1,202.3 395.1,202.4 396.9,202.7 398.3,203.2 399.1,203.8 399.4,204.4 399.0,205.1 398.1,205.8" fill="none" stroke="var(--hc-art-mid)" stroke-width="0.75" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="440.0,210.4 438.6,211.0 436.8,211.6 434.7,212.0 432.4,212.2 430.2,212.3 428.1,212.1 426.4,211.8 425.0,211.4 424.2,210.8 423.9,210.1 424.2,209.5 425.1,208.8 426.5,208.1 428.3,207.6 430.4,207.2 432.7,207.0 434.9,206.9 437.0,207.0 438.8,207.3 440.1,207.8 440.9,208.4 441.2,209.0 440.9,209.7 440.0,210.4" fill="none" stroke="var(--hc-art-mid)" stroke-width="0.75" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="273.8,116.7 249.2,130.9 249.2,71.4 273.8,57.2" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="134.8,118.3 249.2,130.9 249.2,71.4 134.8,58.8" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="159.4,44.6 273.8,57.2 249.2,71.4 134.8,58.8" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="136.5,116.7 190.9,122.7 190.9,66.9 136.5,60.9" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="179.6,116.9 186.1,117.6" fill="none" stroke="var(--hc-art-line)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="193.7,123.0 248.1,129.0 248.1,73.2 193.7,67.2" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="236.8,123.2 243.3,123.9" fill="none" stroke="var(--hc-art-line)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />
                    <!-- IDEARE CARD FIXES 20261204: shelf clearance and cabinet depth order -->
                    <polygon points="388.4,129.3 367.6,141.3 367.6,137.6 388.4,125.6" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="257.0,129.1 367.6,141.3 367.6,137.6 257.0,125.4" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="277.8,113.4 388.4,125.6 367.6,137.6 257.0,125.4" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="293.2,119.0 285.7,123.4 285.7,107.6 293.2,103.2" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="273.6,122.1 285.7,123.4 285.7,107.6 273.6,106.2" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="281.1,101.9 293.2,103.2 285.7,107.6 273.6,106.2" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="306.3,120.5 298.7,124.8 298.7,104.4 306.3,100.0" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="289.4,123.8 298.7,124.8 298.7,104.4 289.4,103.3" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="297.0,99.0 306.3,100.0 298.7,104.4 289.4,103.3" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="327.6,122.8 320.1,127.2 320.1,113.2 327.6,108.9" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="305.2,125.5 320.1,127.2 320.1,113.2 305.2,111.6" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="312.8,107.2 327.6,108.9 320.1,113.2 305.2,111.6" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="365.1,126.9 357.5,131.3 357.5,113.6 365.1,109.3" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="344.5,129.9 357.5,131.3 357.5,113.6 344.5,112.2" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="352.1,107.8 365.1,109.3 357.5,113.6 344.5,112.2" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="388.4,98.6 367.6,110.6 367.6,106.9 388.4,94.9" fill="var(--hc-art-wood)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="257.0,98.4 367.6,110.6 367.6,106.9 257.0,94.7" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="277.8,82.7 388.4,94.9 367.6,106.9 257.0,94.7" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="298.8,89.0 291.2,93.3 291.2,80.3 298.8,75.9" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="279.1,92.0 291.2,93.3 291.2,80.3 279.1,79.0" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="286.7,74.6 298.8,75.9 291.2,80.3 279.1,79.0" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="317.4,91.0 309.8,95.4 309.8,77.7 317.4,73.3" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="297.7,94.0 309.8,95.4 309.8,77.7 297.7,76.4" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="305.3,72.0 317.4,73.3 309.8,77.7 297.7,76.4" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="353.9,95.0 346.3,99.4 346.3,86.4 353.9,82.0" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="329.6,97.5 346.3,99.4 346.3,86.4 329.6,84.5" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="337.2,80.2 353.9,82.0 346.3,86.4 329.6,84.5" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="366.7,96.5 359.1,100.8 359.1,83.1 366.7,78.8" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="349.8,99.8 359.1,100.8 359.1,83.1 349.8,82.1" fill="var(--hc-art-wood-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="357.4,77.8 366.7,78.8 359.1,83.1 349.8,82.1" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="533.3,145.3 508.6,159.4 508.6,99.9 533.3,85.7" fill="var(--hc-art-side)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="373.8,144.6 508.6,159.4 508.6,99.9 373.8,85.1" fill="var(--hc-art-mid)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="398.4,70.9 533.3,85.7 508.6,99.9 373.8,85.1" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polygon points="375.5,143.0 417.7,147.6 417.7,91.8 375.5,87.2" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="406.3,141.9 412.8,142.6" fill="none" stroke="var(--hc-art-line)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="420.5,147.9 462.6,152.6 462.6,96.8 420.5,92.1" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="451.3,146.8 457.8,147.5" fill="none" stroke="var(--hc-art-line)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />
                    <polygon points="465.4,152.9 507.6,157.5 507.6,101.7 465.4,97.1" fill="var(--hc-art-light)" stroke="var(--hc-art-line)" stroke-width="0.8" stroke-linejoin="round" />
                    <polyline points="496.2,151.8 502.7,152.5" fill="none" stroke="var(--hc-art-line)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />
                    <polyline points="75.0,273.9 474.9,317.9" fill="none" stroke="var(--hc-art-line)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="78.7,271.7 71.2,276.1" fill="none" stroke="var(--hc-art-line)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                    <polyline points="478.6,315.7 471.1,320.1" fill="none" stroke="var(--hc-art-line)" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
                </svg>
            </div>
            <div class="hc-panel-copy">
                <h3 id="hc-cabinet-name">Cabinet Designer</h3>
                <p id="hc-cabinet-description">Plan made-to-measure cabinets, choose your finishes and create a first draft for our team.</p>
            </div>
            <div class="hc-panel-action"><span id="hc-cabinet-action">Design your cabinets</span><svg class="hc-panel-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg></div>
        </a>
    </div>
</div>
</<?= $ideareStudioTag ?>>
