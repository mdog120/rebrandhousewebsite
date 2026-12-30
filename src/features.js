const videoSection = document.querySelector('[data-latest-video]');

if (videoSection) {
  const player = videoSection.querySelector('iframe');
  const heading = videoSection.querySelector('[data-video-title]');
  const description = videoSection.querySelector('[data-video-description]');
  const label = videoSection.querySelector('[data-video-label]');
  const status = videoSection.querySelector('[data-video-status]');
  const watchLink = videoSection.querySelector('[data-video-link]');
  const refreshVideo = async () => {
    try {
      const response = await fetch('/api/latest-video', { signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error('Video unavailable');
      const { video, stale } = await response.json();
      if (!video || !/^[\w-]{11}$/.test(video.videoId)) throw new Error('Invalid video');
      const source = `https://www.youtube.com/embed/${video.videoId}?rel=0&playsinline=1`;
      if (player.getAttribute('src') !== source) player.src = source;
      player.title = `${video.title} — ReBrand House`;
      heading.textContent = video.title;
      description.textContent = video.description
        ? `${video.description.split('\n').find((line) => line.trim())?.slice(0, 220) || 'Watch the newest upload from ReBrand House.'}`
        : 'Watch the newest upload from ReBrand House.';
      label.textContent = stale ? 'RECENT UPLOAD' : 'NEWEST UPLOAD';
      status.textContent = stale ? 'Showing the most recently checked upload.'
        : `Published ${new Date(video.published).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Chicago' })}`;
      watchLink.href = `https://www.youtube.com/watch?v=${video.videoId}`;
    } catch {
      const uploads = 'https://www.youtube.com/embed/videoseries?list=UUEInbIcfUmrRmKZQLd2a2zQ&rel=0&playsinline=1';
      if (!player.src.includes('/embed/videoseries')) player.src = uploads;
      player.title = 'Newest uploads from ReBrand House';
      heading.textContent = 'Fresh from ReBrand House';
      description.textContent = 'Watch the newest upload from our YouTube channel.';
      label.textContent = 'NEWEST UPLOAD';
      status.textContent = 'Our channel’s uploads playlist updates automatically.';
      watchLink.href = 'https://www.youtube.com/playlist?list=UUEInbIcfUmrRmKZQLd2a2zQ';
    }
  };
  refreshVideo();
  window.setInterval(() => {
    if (!document.hidden) refreshVideo();
  }, 300000);
}

document.querySelectorAll('[data-contact-form]').forEach((form) => {
  const status = form.querySelector('[data-form-status]');
  const submit = form.querySelector('button[type="submit"]');
  const unavailable = 'Online sending is temporarily unavailable. Please email life@rebrandhouse.org or call (682) 747-6388.';
  fetch('/api/contact-status').then(async (response) => {
    if (!response.ok || !(await response.json()).ready) {
      submit.disabled = true;
      status.textContent = unavailable;
    }
  }).catch(() => {
    submit.disabled = true;
    status.textContent = unavailable;
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your request…';
    const values = new FormData(form);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: values.get('type'),
          name: values.get('name'),
          email: values.get('email'),
          phone: values.get('phone') || '',
          message: values.get('message') || '',
          website: values.get('website'),
          consent: values.get('consent') === 'on',
        }),
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || unavailable);
      status.textContent = result.message;
      form.reset();
    } catch (error) {
      status.textContent = error.name === 'TimeoutError'
        ? 'We could not confirm delivery. Please email life@rebrandhouse.org rather than submitting again.'
        : error.message === 'Failed to fetch' ? unavailable : error.message;
    } finally {
      submit.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
});

document.querySelectorAll('[data-copy-email]').forEach((button) => {
  button.addEventListener('click', async () => {
    const status = document.querySelector('[data-copy-status]');
    try {
      await navigator.clipboard.writeText('life@rebrandhouse.org');
      status.textContent = 'Zelle email copied: life@rebrandhouse.org';
    } catch {
      status.textContent = 'Use life@rebrandhouse.org as the recipient in your bank’s Zelle service.';
    }
  });
});

window.addEventListener('pageshow', () => {
  document.querySelector('.page-fade')?.classList.remove('is-active', 'is-loading');
});
