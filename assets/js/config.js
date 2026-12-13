/* X-Radio — налаштування станцій.
   Щоб змінити потік, логотип або джерело "Зараз грає", редагуйте лише цей файл. */
window.XR_CONFIG = {
  site: {
    name: 'X-Radio',
    tagline: 'Your #1 Music Station',
    liveSite: 'https://xradio.live/',
    app: 'https://play.google.com/store/apps/details?id=com.xradioibiza',
    social: [
      { label: 'YouTube', url: 'https://www.youtube.com/@xradio_official' },
      { label: 'Instagram', url: 'https://www.instagram.com/xradio_official' },
      { label: 'TikTok', url: 'https://www.tiktok.com/@xradio.live' },
      { label: 'Telegram', url: 'https://t.me/xradioibiza' },
      { label: 'X', url: 'https://x.com/xradioofficial' },
      { label: 'Facebook', url: 'https://www.facebook.com/xradioua' }
    ]
  },

  stations: {
    main: {
      name: 'X-Radio',
      tagline: 'Your #1 Music Station',
      cover: 'https://xradio.live/wp-content/uploads/2025/04/X-Radio-3-Photoroom-5.jpg',
      // Порядок = пріоритет. Якщо браузер не вміє Ogg (Safari), HD пропускається автоматично.
      streams: [
        { id: 'hd', label: 'HD', url: 'https://giss.tv:666/xradio_channel.ogg', type: 'audio/ogg' },
        { id: '128', label: '128', url: 'https://stream.zenolive.com/woxtg7gdfuivv', type: 'audio/mpeg' }
      ],
      meta: { type: 'zeno', mount: 'woxtg7gdfuivv' }
    },

    lounge: {
      name: 'X-Radio Lounge',
      tagline: 'Allow yourself peace',
      cover: 'https://xradio.live/wp-content/uploads/2025/06/X-Radio-2.jpg',
      streams: [
        { id: 'main', label: '128', url: 'https://s-us1.srv-control.com:5070/stream', type: 'audio/mpeg' }
      ],
      // Пробуємо Icecast, потім Shoutcast. Якщо сервер не віддає CORS — назва треку просто не показується.
      meta: {
        type: 'status',
        urls: [
          'https://s-us1.srv-control.com:5070/status-json.xsl',
          'https://s-us1.srv-control.com:5070/stats?sid=1&json=1'
        ]
      }
    },

    ibiza: {
      name: 'Ibiza Plus',
      tagline: 'The Next Level Of Chill',
      cover: 'https://xradio.live/wp-content/uploads/2025/11/X.png',
      streams: [
        { id: 'main', label: '128', url: 'https://radio.nitro-server.uk/listen/ibizaplus/radio.mp3', type: 'audio/mpeg' }
      ],
      meta: { type: 'azuracast', url: 'https://radio.nitro-server.uk/api/nowplaying/ibizaplus' }
    },

    low: {
      name: 'X-Radio Low Internet',
      tagline: 'Для слабкого зв’язку',
      cover: '',
      // TODO: вставте сюди адресу 64 kbps (HE-AAC) потоку, коли вона буде.
      // Поки що використовується 128 kbps потік Zeno.
      streams: [
        { id: '128', label: '128', url: 'https://stream.zenolive.com/woxtg7gdfuivv', type: 'audio/mpeg' }
      ],
      meta: { type: 'zeno', mount: 'woxtg7gdfuivv' },
      noArtwork: true
    }
  }
};
