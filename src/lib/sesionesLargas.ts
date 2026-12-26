// Sesiones de 15 minutos o más, medidas el 26 dic 2026. Fuera canciones sueltas y
// vídeos. Los audios subidos a XPEAK con duración en set_ondas entran solos; un
// enlace externo nuevo hay que medirlo y añadirlo aquí, con su dueño.
export const SESION_MINIMA = 900;
// enlace → user_id de su dueño: nadie más puede apuntárselo.
export const SESIONES_MEDIDAS = new Map<string, string>([
  ['https://auth.xpeak.es/storage/v1/object/public/audio-sessions/62fe8423-2c88-428c-8f76-23c571e3afe9/sessions/1796048045913-Sesiom_Agosto.mp3', '62fe8423-2c88-428c-8f76-23c571e3afe9'],
  ['https://auth.xpeak.es/storage/v1/object/public/audio-sessions/a567aaaa-8f7d-4e43-ae15-f26ef31c5549/sessions/1796143007138-afrohouse_2026_4-26_online-audio-converter.com_.mp3', 'a567aaaa-8f7d-4e43-ae15-f26ef31c5549'],
  ['https://auth.xpeak.es/storage/v1/object/public/audio-sessions/f6ca257b-237b-4ad9-91bd-11dae9e3283e/sessions/1796476449615-Live_session_v1.mp3', 'f6ca257b-237b-4ad9-91bd-11dae9e3283e'],
  ['https://ddrqhwravupjzysriblq.supabase.co/storage/v1/object/public/audio-sessions/3d2ee8e4-a000-45ab-80f2-e8f345441891/sessions/1794296459174-Dj-Calle-Set-en-directe-Platja-de-Altafulla_.mp3', '3d2ee8e4-a000-45ab-80f2-e8f345441891'],
  ['https://ddrqhwravupjzysriblq.supabase.co/storage/v1/object/public/audio-sessions/58af7119-09c3-47ab-a36a-046a31766389/sessions/1794407884833-Sesion_Dj_Dafra.mp3', '58af7119-09c3-47ab-a36a-046a31766389'],
  ['https://ddrqhwravupjzysriblq.supabase.co/storage/v1/object/public/audio-sessions/7ee6d4f2-916b-4b52-bd14-d9d250a75bac/sessions/1787686786708-Para_Bee.mp3', '7ee6d4f2-916b-4b52-bd14-d9d250a75bac'],
  ['https://ddrqhwravupjzysriblq.supabase.co/storage/v1/object/public/audio-sessions/8570ba10-5e38-4a4a-a934-849bbe30924b/sessions/1798219160000-Live_At_3.mp3', '8570ba10-5e38-4a4a-a934-849bbe30924b'],
  ['https://ddrqhwravupjzysriblq.supabase.co/storage/v1/object/public/audio-sessions/9b737ebc-e2b6-478b-83dd-99c10ab06ef2/sessions/1789043913026-Sesion_techno_old_school._.._Jsus_.m4a', '9b737ebc-e2b6-478b-83dd-99c10ab06ef2'],
  ['https://ddrqhwravupjzysriblq.supabase.co/storage/v1/object/public/audio-sessions/9b737ebc-e2b6-478b-83dd-99c10ab06ef2/sessions/1789043941422-Jsus...Sesion_techno_viejaescuela...m4a', '9b737ebc-e2b6-478b-83dd-99c10ab06ef2'],
  ['https://ddrqhwravupjzysriblq.supabase.co/storage/v1/object/public/audio-sessions/9b737ebc-e2b6-478b-83dd-99c10ab06ef2/sessions/1789043967882-Techno_....jsus...m4a', '9b737ebc-e2b6-478b-83dd-99c10ab06ef2'],
  ['https://hearthis.at/66b3e056eab6f/', '9c94a53b-0532-45ac-af69-488329a5d73f'],
  ['https://hearthis.at/guillermo-garcia-pardo-vaquero/set/554732-11570768/', '0969bc59-2826-4704-98a9-9081942135c9'],
  ['https://hearthis.at/leinadj/vulcano-2/', '8570ba10-5e38-4a4a-a934-849bbe30924b'],
  ['https://hearthis.at/leinadj/vulcano-3/', '8570ba10-5e38-4a4a-a934-849bbe30924b'],
  ['https://hearthis.at/zulo-creativo/live-07-12-2026-18-30/', 'ab1f4291-68d7-40e7-bde4-9b652151f061'],
  ['https://hearthis.at/zulo-creativo/sesiocan-techno-6-12-2026/', 'ab1f4291-68d7-40e7-bde4-9b652151f061'],
  ['https://on.soundcloud.com/8CGi86y5b8iU0e9X8h', 'b0f68f18-cc6d-45d8-8fd5-f2d1d3ec884a'],
  ['https://on.soundcloud.com/FMfrnUaAQeTDmQw25F', 'f131e147-b001-47d6-b2ca-7ad28badac20'],
  ['https://on.soundcloud.com/Gkh0JRLsFM0zZYmu2S', '1752cf52-ee2e-4174-acd3-df844e033d71'],
  ['https://on.soundcloud.com/HpDegFuxVCS8tZXqVF', '704dbf4e-b376-4841-84b8-2fe62c9dd499'],
  ['https://on.soundcloud.com/NxR1TTluc4dwqZwlwR', 'ad0ba7a8-5da2-4ae0-86e2-2a3937daec3f'],
  ['https://on.soundcloud.com/W8oRxKxGnxAuYVMwfl', 'd100e104-8a7a-481c-90e2-ba471bf28bc5'],
  ['https://on.soundcloud.com/oaLVo0CRlkEAPQq9rI', 'f131e147-b001-47d6-b2ca-7ad28badac20'],
  ['https://on.soundcloud.com/zGoQ7cSK0LgDtpl7NH', '55f8b2a6-24f3-483a-91a9-7e46254a81c2'],
  ['https://on.soundcloud.com/zz9c4bk2HJ3UoZwGaB', 'ad0ba7a8-5da2-4ae0-86e2-2a3937daec3f'],
  ['https://soundcloud.com/daninunez/athomemonchito1-0-wav-mp3', '8570ba10-5e38-4a4a-a934-849bbe30924b'],
  ['https://soundcloud.com/dj-vizard/dj-vizard-hardcore-session-001?in=dj-vizard/sets/sesionesdjv&si=38115e8e6138407fb363ad4027f3a6f8&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing', '93d516b7-fbe6-4e16-a05a-63a048d239c3'],
  ['https://soundcloud.com/dj-vizard/dj-vizard-live-sala-dlocos?in=dj-vizard/sets/sesionesdjv&si=0d26cdc9b783475cb1ff025149c6a1dd&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing', '93d516b7-fbe6-4e16-a05a-63a048d239c3'],
  ['https://soundcloud.com/dj-vizard/dj-vizard-set-toktumi-090-05?in=dj-vizard/sets/sesionesdjv&si=dc8adff0bb434831ad779d5252735522&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing', '93d516b7-fbe6-4e16-a05a-63a048d239c3'],
  ['https://soundcloud.com/dj-vizard/dj-vizard-tiesto-tribute?in=dj-vizard/sets/sesionesdjv&si=e3e3b62c04884363b992b58c2811d494&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing', '93d516b7-fbe6-4e16-a05a-63a048d239c3'],
  ['https://soundcloud.com/dj-vizard/el-tatuao-dj-marcos-loca-fm-2002-1?in=dj-vizard/sets/sesionesdjv&si=ee7857e8ed364b879586f0e3f84710f1&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing', '93d516b7-fbe6-4e16-a05a-63a048d239c3'],
  ['https://soundcloud.com/dj-vizard/el-tatuao-dj-marcos-loca-fm-2003-2?in=dj-vizard/sets/sesionesdjv&si=9886294887db4e51b7b9af6a214632f4&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing', '93d516b7-fbe6-4e16-a05a-63a048d239c3'],
  ['https://soundcloud.com/lobitro/remember-djnexrem?si=57d8e085c2f041aaa18830371ff4df06&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing', '5e042582-667e-4319-b4b9-8ee52b5cd318'],
  ['https://soundcloud.com/nikelado-wav/gazpacho-set-10-10-2025-set?utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing', '6bac2cc6-1896-41d6-a988-1abedfbe8f54'],
  ['https://www.mixcloud.com/DjPoly_music/dj-poly-fresh-house-14-01-26/', 'ffcb5d2c-4d59-48e1-8e44-eaab5a852a7b'],
  ['https://www.mixcloud.com/DjPoly_music/dj-poly-music-to-train/', 'ffcb5d2c-4d59-48e1-8e44-eaab5a852a7b'],
  ['https://www.mixcloud.com/ZuloCreativo/sesi%C3%B3n-techno-2-11-2026/?utm_medium=share&utm_source=clipboard&utm_content=show&utm_term=VXNlcjo1MTMyOTQyNA%3D%3D', 'ab1f4291-68d7-40e7-bde4-9b652151f061'],
  ['https://www.mixcloud.com/ZuloCreativo/sesi%C3%B3n-techno/?utm_medium=share&utm_source=clipboard&utm_content=cloudcast&utm_term=VXNlcjo1MTMyOTQyNA%3D%3D', 'ab1f4291-68d7-40e7-bde4-9b652151f061'],
  ['https://www.mixcloud.com/djpele_dj/dj_pele-remember-sesion-vol3/?utm_medium=share&utm_source=system_share&utm_content=show&utm_term=VXNlcjo1NTUyMzIwMg%3D%3D', '19636ef3-d694-4db2-8537-3411e5448142'],
]);

const HOSTS_PROPIOS = ['auth.xpeak.es', 'ddrqhwravupjzysriblq.supabase.co'];

/** true si es un archivo subido a XPEAK dentro de la carpeta de ese usuario (ruta ya normalizada). */
export const esAudioPropio = (url: string, userId: string) => {
  if (/%2e|%2f|%5c|\\|[?#]|\/\.{1,2}(\/|$)/i.test(url)) return false;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && HOSTS_PROPIOS.includes(u.hostname)
      && u.pathname.startsWith(`/storage/v1/object/public/audio-sessions/${userId}/`);
  } catch {
    return false;
  }
};
