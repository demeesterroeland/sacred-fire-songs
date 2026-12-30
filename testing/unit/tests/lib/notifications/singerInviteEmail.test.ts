// Story 3.6.7 (#674): the invitation e-mail to a credited singer who has no account.
import { describe, expect, it } from 'vitest';
import { buildSingerInviteEmail } from '@/lib/notifications/singerInviteEmail';

const LINK = 'https://songs.example.org/auth/sign-up';

describe('buildSingerInviteEmail', () => {
  it('names the owner and the song, and links to the sign-up page', () => {
    const mail = buildSingerInviteEmail({ ownerName: 'Bart', songTitle: 'Wachuma Song', signUpLink: LINK }, 'en');
    expect(mail.text).toContain('Bart credited you as the singer of "Wachuma Song"');
    expect(mail.text).toContain(LINK);
    expect(mail.html).toContain('Bart credited you as the singer of &quot;Wachuma Song&quot;');
    expect(mail.html).toContain(`href="${LINK}"`);
    expect(mail.html).toContain('<!-- primary-button -->');
  });

  it('uses a fixed subject: no member-typed text in a header', () => {
    const a = buildSingerInviteEmail({ ownerName: 'Bart', songTitle: 'Song A', signUpLink: LINK }, 'en');
    const b = buildSingerInviteEmail({ ownerName: 'Eva', songTitle: 'Song B', signUpLink: LINK }, 'en');
    expect(a.subject).toBe('You were credited as a singer on Sacred Fire Songs');
    expect(b.subject).toBe(a.subject);
  });

  // Story 4.6.12 (#892): only a singer who will be able to hear the recording is invited.
  it('says that the singer can listen after confirming the address', () => {
    const mail = buildSingerInviteEmail({ ownerName: 'Bart', songTitle: 'Wachuma Song', signUpLink: LINK }, 'en');
    expect(mail.text).toContain('You can then listen to the recording on your profile page.');
  });

  it('says why the stranger received it and that they can ignore it', () => {
    const mail = buildSingerInviteEmail({ ownerName: 'Bart', songTitle: 'Song', signUpLink: LINK }, 'en');
    expect(mail.text).toContain('someone entered your address');
    expect(mail.text).toContain('We did not create an account for you');
    expect(mail.text).toContain('ignore this e-mail');
  });

  it('never contains a file name, a storage path or an e-mail address', () => {
    const mail = buildSingerInviteEmail({ ownerName: 'Bart', songTitle: 'Song', signUpLink: LINK }, 'en');
    expect(`${mail.subject}\n${mail.text}`).not.toMatch(/@|\.webm|\.mp3|storage/i);
  });

  it('uses neutral wording when the owner name is an e-mail address or missing', () => {
    const address = buildSingerInviteEmail({ ownerName: 'bart@example.org', songTitle: 'Song', signUpLink: LINK }, 'en');
    expect(address.text).toContain('A member credited you');
    expect(address.text).not.toContain('bart@example.org');
    expect(buildSingerInviteEmail({ ownerName: null, songTitle: 'Song', signUpLink: LINK }, 'en').text).toContain('A member credited you');
  });

  it('uses neutral wording when the song title could carry a link', () => {
    const mail = buildSingerInviteEmail({ ownerName: 'Bart', songTitle: 'Win now at evil.example', signUpLink: LINK }, 'en');
    expect(mail.text).toContain('credited you as the singer of "a song"');
    expect(mail.text).not.toContain('evil.example');
    expect(mail.html).not.toContain('evil.example');
  });

  it('escapes markup in names and titles', () => {
    const mail = buildSingerInviteEmail({ ownerName: 'Bart', songTitle: '<script>x</script> & "co"', signUpLink: LINK }, 'en');
    expect(mail.html).not.toContain('<script>');
    expect(mail.html).toContain('&lt;script&gt;x&lt;/script&gt; &amp;');
  });

  it('cuts a very long name and title', () => {
    const mail = buildSingerInviteEmail({ ownerName: 'N'.repeat(500), songTitle: 'T'.repeat(500), signUpLink: LINK }, 'en');
    expect(mail.text.length).toBeLessThan(1200);
    expect(mail.text).toContain('…');
  });

  it('keeps header and body free of line breaks from the inputs', () => {
    const mail = buildSingerInviteEmail({ ownerName: 'Bart\r\nBcc: x', songTitle: 'Song\nSecond line', signUpLink: LINK }, 'en');
    expect(mail.subject).not.toMatch(/[\r\n]/);
    expect(mail.text).toContain('Bart Bcc: x credited you as the singer of "Song Second line"');
  });
});
