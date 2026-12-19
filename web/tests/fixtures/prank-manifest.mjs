// The engine still supports prank clips; the private dog's artwork set does not ship one.
// Keep engine coverage independent of which downloadable artwork is installed.
export function withPrank(source) {
  const m = structuredClone(source);
  m.stickers.push({ id: 'fart', label: '放个屁', group: 'happy', pinyin: 'fang ge pi', initials: 'fgp', keywords: ['放屁', 'fp', 'fangpi', 'pi'] });
  m.reactions.fart = {
    couple: 'none', visitor: { lulu: 'lulu_fart_01', lumei: 'lumei_stomp_3s' },
    host: { lulu: ['lulu_shy_02', 'lulu_angry_01'], lumei: 'lumei_stomp_3s' }, toast: '放完就跑 💨',
  };
  for (const [character, names] of Object.entries({ lulu: ['lulu_fart_01', 'lulu_shy_02', 'lulu_angry_01'], lumei: ['lumei_stomp_3s'] })) {
    const outfit = m.characters[character].outfits.classic;
    for (const name of names) {
      const key = `fixture-${name}`;
      m.clips[key] = { ...m.clips[outfit.actions.react], file: `fixtures/${name}.webp`, delays: [name === 'lumei_stomp_3s' ? 3 : 1] };
      outfit.named[name] = key;
      if (name === 'lulu_fart_01') outfit.clipSounds[name] = 'fart';
    }
  }
  m.clips['fixture-stomp-full'] = { ...m.clips['fixture-lumei_stomp_3s'], delays: [6.3] };
  m.characters.lumei.outfits.classic.named.lumei_stomp_01 = 'fixture-stomp-full';
  m.characters.lumei.outfits.lace = m.characters.lumei.outfits.classic;
  return m;
}
