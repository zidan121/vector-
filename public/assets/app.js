(() => {
  const input = document.getElementById('imageInput');
  const dropzone = document.getElementById('dropzone');
  const preview = document.getElementById('preview');
  const meta = document.getElementById('fileMeta');
  const button = document.getElementById('processBtn');
  const status = document.getElementById('status');
  const resultStage = document.getElementById('resultStage');
  const download = document.getElementById('downloadBtn');
  let selectedFile = null;
  let previewUrl = null;

  const showStatus = (message, kind = '') => {
    status.textContent = message;
    status.className = 'status ' + kind;
  };

  function selectFile(file) {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) return showStatus('Format file harus JPG, PNG, atau WEBP.', 'error');
    if (file.size > 10 * 1024 * 1024) return showStatus('Ukuran file maksimal 10 MB.', 'error');
    selectedFile = file;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    preview.src = previewUrl;
    preview.hidden = false;
    dropzone.querySelector('.upload-icon').hidden = true;
    dropzone.querySelector('strong').textContent = file.name;
    dropzone.querySelectorAll('span:not(.upload-icon)').forEach(el => el.hidden = true);
    dropzone.querySelector('small').textContent = 'Klik untuk mengganti foto';
    meta.textContent = (file.size / 1024 / 1024).toFixed(2) + ' MB · ' + file.type;
    showStatus('Foto siap diproses.');
  }

  input.addEventListener('change', () => selectFile(input.files[0]));
  ['dragenter', 'dragover'].forEach(name => dropzone.addEventListener(name, e => {
    e.preventDefault(); dropzone.classList.add('dragging');
  }));
  ['dragleave', 'drop'].forEach(name => dropzone.addEventListener(name, e => {
    e.preventDefault(); dropzone.classList.remove('dragging');
  }));
  dropzone.addEventListener('drop', e => selectFile(e.dataTransfer.files[0]));

  button.addEventListener('click', async () => {
    if (!selectedFile) return showStatus('Pilih foto terlebih dahulu.', 'error');
    const form = new FormData();
    form.append('image', selectedFile);
    form.append('style', document.getElementById('style').value);
    form.append('background', document.querySelector('input[name="background"]:checked').value);
    form.append('size', document.getElementById('size').value);
    button.disabled = true;
    button.textContent = 'Memeriksa dan mengirim foto…';
    showStatus('Mengirim foto ke server dengan aman.');
    try {
      const response = await fetch('/api/process', { method: 'POST', body: form });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || 'Proses gagal.');
      resultStage.innerHTML = '';
      const image = document.createElement('img');
      image.src = data.image_url;
      image.alt = 'Hasil vector cartoon';
      resultStage.appendChild(image);
      download.href = data.download_url;
      download.classList.remove('disabled');
      download.setAttribute('aria-disabled', 'false');
      showStatus('Selesai! Hasil siap diunduh.', 'success');
    } catch (error) {
      showStatus(error.message, 'error');
    } finally {
      button.disabled = false;
      button.innerHTML = '✦ Proses dengan AI <span>→</span>';
    }
  });
})();
