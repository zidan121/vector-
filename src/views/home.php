<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#06152d">
  <meta name="description" content="NEURO VECTOR STUDIO — ubah foto menjadi Vector Cartoon HD.">
  <title>NEURO VECTOR STUDIO</title>
  <link rel="stylesheet" href="/assets/style.css">
</head>
<body>
<header class="topbar">
  <a class="brand" href="/"><span class="brand-icon">✦</span><span>NEURO <b>VECTOR</b></span></a>
  <nav><a href="#beranda">Beranda</a><a href="#studio">Buat Vector</a><a href="#cara">Cara Kerja</a></nav>
  <a class="nav-cta" href="#studio">Mulai Gratis <span>↗</span></a>
</header>

<main>
<section class="hero" id="beranda">
  <div class="hero-copy">
    <div class="eyebrow"><span></span> AI IMAGE TRANSFORMATION STUDIO</div>
    <h1>Foto biasa jadi<br><em>Vector Cartoon HD.</em></h1>
    <p>Ubah foto truk, mobil, motor, orang, dan berbagai objek menjadi ilustrasi kartun penuh detail dengan pilihan PNG transparan.</p>
    <div class="hero-actions"><a class="primary" href="#studio">✦ Buat Vector Sekarang <span>→</span></a><a class="secondary" href="#cara">Pelajari cara kerja</a></div>
    <div class="metrics"><div><b>HD</b><span>Detail tajam</span></div><div><b>PNG</b><span>Transparan</span></div><div><b>5+</b><span>Pilihan gaya</span></div></div>
  </div>
  <div class="hero-art">
    <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div>
    <div class="art-card"><div class="art-tag">VECTOR STYLE <span>● READY</span></div><div class="truck-emoji">🚚</div><div class="art-caption">Dari foto menjadi karya ilustrasi.</div></div>
    <div class="float-chip chip-top">✦ HIGH DETAIL</div><div class="float-chip chip-bottom">▧ PNG TRANSPARAN</div>
  </div>
</section>

<section class="studio-wrap" id="studio">
  <div class="section-heading"><div><div class="eyebrow dark">YOUR CREATIVE WORKSPACE</div><h2>Mulai dari fotomu.</h2><p>Upload foto, pilih tampilan, lalu proses dengan mesin AI.</p></div><div class="secure">▣ FILE DIPROSES DENGAN VALIDASI</div></div>
  <div class="studio-grid">
    <section class="panel upload-panel">
      <div class="panel-title"><span class="number">01</span><div><h3>Upload foto</h3><p>Pilih foto dengan objek yang jelas.</p></div></div>
      <label class="dropzone" id="dropzone" for="imageInput">
        <input id="imageInput" type="file" accept="image/jpeg,image/png,image/webp">
        <span class="upload-icon">↑</span><strong>Tarik foto ke sini</strong><span>atau klik untuk memilih file</span><small>JPG, PNG, WEBP · Maks. 10 MB</small>
        <img id="preview" alt="Preview foto" hidden>
      </label>
      <div class="file-meta" id="fileMeta">Belum ada foto dipilih</div>
    </section>

    <section class="panel settings-panel">
      <div class="panel-title"><span class="number">02</span><div><h3>Atur gaya</h3><p>Sesuaikan hasil yang kamu inginkan.</p></div></div>
      <label class="field-label" for="style">Gaya ilustrasi</label>
      <select id="style"><option value="vector">Vector Cartoon — Detail</option><option value="semi-realistic">Semi Realistic Cartoon</option><option value="3d">3D Cartoon</option><option value="anime">Anime</option><option value="sticker">Sticker Illustration</option></select>
      <span class="field-label">Latar belakang</span>
      <div class="choice-row"><label><input type="radio" name="background" value="transparent" checked><span>PNG transparan</span></label><label><input type="radio" name="background" value="original"><span>Pertahankan latar</span></label></div>
      <label class="field-label" for="size">Resolusi target</label>
      <select id="size"><option value="2048">HD · 2048 px</option><option value="1024">Standard · 1024 px</option><option value="4096">Ultra HD · 4096 px</option></select>
      <button class="process-btn" id="processBtn" type="button">✦ Proses dengan AI <span>→</span></button>
      <div class="status" id="status" role="status">Pilih foto untuk memulai.</div>
    </section>

    <section class="panel result-panel">
      <div class="panel-title"><span class="number">03</span><div><h3>Hasil vector</h3><p>Preview hasil proses AI kamu.</p></div></div>
      <div class="result-stage" id="resultStage"><div class="result-placeholder"><span>✧</span><b>Hasilmu akan muncul di sini</b><small>Belum ada gambar diproses</small></div></div>
      <a class="download-btn disabled" id="downloadBtn" href="#" aria-disabled="true">↓ Unduh PNG</a>
    </section>
  </div>
  <p class="privacy-note">Privasi: file upload sementara tidak ditampilkan ke publik. Jangan unggah gambar sensitif.</p>
</section>

<section class="how" id="cara"><div class="eyebrow">SIMPLE WORKFLOW</div><h2>Tiga langkah menuju vector.</h2><div class="steps"><article><span>01</span><h3>Upload foto</h3><p>Gunakan foto yang terang dan objek terlihat jelas.</p></article><article><span>02</span><h3>Pilih karakter</h3><p>Atur gaya ilustrasi, latar, dan resolusi target.</p></article><article><span>03</span><h3>Unduh hasil</h3><p>Simpan hasil PNG setelah proses AI berhasil.</p></article></div></section>
</main>
<footer><a class="brand" href="/"><span class="brand-icon">✦</span><span>NEURO <b>VECTOR</b></span></a><span>Creative tools for everyone · © 2026</span></footer>
<script src="/assets/app.js" defer></script>
</body></html>
