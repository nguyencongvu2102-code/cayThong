(() => {
  let player;
  let ready = false;
  let failed = false;
  let playing = false;
  function report() {
    window.christmasYouTubePlaying = playing;
    window.dispatchEvent(new CustomEvent('christmas-music-state', { detail: { playing } }));
  }
  function play() {
    if (!ready || failed || playing) return;
    player.unMute();
    player.setVolume(50);
    player.playVideo();
  }
  if (!/^https?:$/.test(location.protocol)) return;
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:fixed;left:-400px;top:0;width:200px;height:200px;pointer-events:none';
  const mount = document.createElement('div');
  host.append(mount);
  document.body.append(host);
  function initialize() {
    if (player) return;
    const videoId = '95EKii01j8E';
    player = new YT.Player(mount, {
      width: 200, height: 200, videoId,
      playerVars: { autoplay: 1, controls: 0, loop: 1, playlist: videoId, playsinline: 1, origin: location.origin },
      events: {
        onReady: () => {
          ready = true;
          const iframe = player.getIframe();
          iframe.title = 'Nhạc Giáng sinh';
          iframe.setAttribute('tabindex', '-1');
          iframe.setAttribute('allow', 'autoplay; encrypted-media');
          iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
          play();
        },
        onStateChange: ({ data }) => { playing = data === 1; report(); },
        onError: ({ data }) => {
          failed = true;
          playing = false;
          report();
          console.warn(`YouTube lỗi ${data}; dùng giai điệu Giáng sinh dự phòng.`);
        }
      }
    });
  }
  document.addEventListener('pointerdown', play, { passive: true });
  document.addEventListener('keydown', play);
  if (window.YT?.Player) initialize();
  else {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { previousReady?.(); initialize(); };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => { failed = true; playing = false; report(); };
    document.head.append(script);
  }
})();
