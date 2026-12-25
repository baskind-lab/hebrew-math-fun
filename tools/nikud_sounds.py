"""How a Hebrew word written with nikud is said, in the IPA of BlueTTS.

The voice's own reader guesses the vowels and often guesses another word (אָדֹם is read "adam"); here they are read from the
nikud. Only what nikud does not tell is taken from the guess, when it is the same word: the stress, a sheva that is
said, and a qamats that is an "o".
"""
import re

CONSONANT = dict(zip('אבגדהוזחטיכךלמםנןסעפףצץקרשת', 'ʔ v ɡ d h v z χ t j χ χ l m m n n s ʔ f f ts ts k ʁ ʃ t'.split()))
HARD = dict(zip('בכךפ', 'bkkp'))
GERESH = {'ג': 'dʒ', 'ז': 'ʒ', 'צ': 'tʃ', 'ץ': 'tʃ'}
SHEVA, DAGESH, SIN = '\u05b0', '\u05bc', '\u05c2'
VOWEL = dict(zip('\u05b1\u05b2\u05b3\u05b4\u05b5\u05b6\u05b7\u05b8\u05b9\u05ba\u05bb\u05c7', 'eaoieeaaoouo'))
QAMATS, PATACH, SEGOL, TSERE = '\u05b8', '\u05b7', '\u05b6', '\u05b5'
HATAF = '\u05b1\u05b2\u05b3'
SONORANT = 'מנלרי'
# said as nikud alone does not tell
PREFIX = 'והבכלמש'
SAID = {
    'בֵּית': 'bˈet', 'חֵית': 'χˈet', 'טֵית': 'tˈet', 'רֵישׁ': 'ʁˈeʃ', 'וָו': 'vˈav', 'תָּו': 'tˈav', 'כָּל': 'kˈol', 'כָל': 'χˈol', 'עַכְשָׁו': 'ʔaχʃˈav',
    'שֶׁלְּךָ': 'ʃelχˈa', 'מַשֶּׁהוּ': 'mˈaʃehu', 'אַחַת': 'ʔaχˈat', 'אַחַד': 'ʔaχˈad', 'זֶבְּרָה': 'zˈebʁa', 'פִּינְגְּוִין': 'pinɡvˈin',
    'בּוֹבִּי': 'bˈobi', 'מְיָאוּ': 'mjˈau', 'קוּקוּרִיקוּ': 'kukuʁˈiku',
    'בּוֹרְשְׁט': 'bˈoʁʃt', 'אוּקְרָאִינָה': 'ʔukʁaʔˈina', 'קִיֵּיב': 'kˈijev',
    'לָמֶד': 'lˈamed', 'חֵצִי': 'χˈetsi', 'אֵיזֶה': 'ʔˈejze', 'סָמֶךְ': 'sˈameχ', 'שָׂרָה': 'sˈaʁa',
}  # fmt: skip
# a qamats that is an "o", by the letters around it
SMALL_QAMATS = re.compile('(אָ(?=זְנ)|קָ(?=דְק)|חָ(?=כְמ|פְש)|תָּ?(?=כְנ))')
POINTED = re.compile('[\u05b0-\u05bc\u05c7]')
WORD = re.compile('[א-ת\u05b0-\u05c7][א-ת\u05b0-\u05c7\'׳]*')
IPA = 'abdefhijklmnopstuvwzɡʁʃʒʔχˈ'


def parts(sounds):
    """A guess as [consonants, vowel, stressed] for each vowel, and the consonants that close the word."""
    found = [(c.replace('ˈ', ''), v, 'ˈ' in c) for c, v in re.findall('([^aeiou]*)([aeiou])', sounds)]
    return found, re.sub('.*[aeiou]', '', sounds)


def vowel_vav(letters, i):
    """The letter ו that only carries an "o" or a "u"."""
    c, marks, _ = letters[i]
    mark = {x for x in marks if x in VOWEL or x == SHEVA}
    return c == 'ו' and (mark <= {'\u05b9', '\u05ba'} and bool(mark) or DAGESH in marks and not mark)


def quiet_start(letters, hint):
    """The first sheva is not said: the guess is the same word, and starts with two consonants (בְּרָכָה)."""
    written = [VOWEL[x] for _, marks, _ in letters for x in marks if x in VOWEL]
    return bool(hint) and len(hint[0][0]) > 1 and hint[0][1] == (written or [''])[0]


def say(word, guess=''):
    """One word; the guess helps with the stress.

    >>> ' '.join(map(say, 'אָדֹם חֹרֶף בַּיִת תַּפּוּחַ מִכְתָּבִים לָאוֹר עֵינַיִם צְהֻבָּה בְּפִיהָ חָכְמָה'.split()))
    'ʔadˈom χˈoʁef bˈajit tapˈuaχ miχtavˈim laʔˈoʁ ʔejnˈajim tsehubˈa befˈiha χoχmˈa'
    >>> say('סָבָא', 'sˈaba'), say('כְּלָבִים', 'klavˈim'), say('הִגִּיעוּ')
    ('sˈava', 'klavˈim', 'hiɡˈiʔu')
    """
    for end, sounds in SAID.items():
        if word.endswith(end) and all(c in PREFIX for c in re.sub('[^א-ת]', '', word[: -len(end)])):
            return (say(word[: -len(end)] + 'א').replace('ʔ', '').replace('ˈ', '') if word != end else '') + sounds
    small = {len(re.sub('[^א-ת]', '', word[: x.start()])) for x in SMALL_QAMATS.finditer(word)}
    letters = [(c, set(marks), g) for c, marks, g in re.findall("([א-ת])([\u05b0-\u05c7]*)(['׳]?)", word)]
    hint, _ = parts(guess)
    out, last = [], len(letters) - 1  # [consonant, vowel, the mark it was written with]
    for i, (c, marks, geresh) in enumerate(letters):
        mark = next((x for x in marks if x in VOWEL), SHEVA if SHEVA in marks else '')
        before = out[-1] if out else None
        if vowel_vav(letters, i) and not (before and before[1]) and (mark in ('\u05b9', '\u05ba') or (DAGESH in marks and not mark)):
            vowel = 'u' if not mark else 'o'
            if before:
                before[1:] = [vowel, c]
            else:
                out.append(['', vowel, c])
            continue
        if c == 'ה' and i == last and not mark:
            continue  # not heard at the end
        sound = GERESH[c] if geresh and c in GERESH else HARD[c] if DAGESH in marks and c in HARD else 's' if SIN in marks else CONSONANT[c]
        if not mark and not (i < last and vowel_vav(letters, i + 1)):
            if c == 'א':
                continue  # rests
            if c == 'י' and before and before[1] == 'i':
                continue
            if c == 'י' and before and before[2] == QAMATS and i == last - 1 and letters[last][0] == 'ו':
                continue  # בָּנָיו
            if c == 'י' and before and before[2] == SEGOL:
                continue  # עָלֶיהָ
            if c == 'ו' and before and before[1] == 'o':
                continue
        if i == last and mark == PATACH and any(x[1] for x in out) and [x[1] for x in out if x[1]][-1] != 'a' and (c in 'חע' or (c == 'ה' and DAGESH in marks)):
            out.append(['', 'a', 'furtive'])
            if c == 'ח':
                out.append(['χ', '', ''])
            continue
        vowel = VOWEL.get(mark, '')
        if mark == SHEVA and i < last:
            after = letters[i + 1][0]
            fronted = all(x[0] in PREFIX for x in letters[:i])  # only small words before it: הַ, וּ, כְּשֶׁ
            if i == 0:
                vowel = 'e' if c in SONORANT + 'ו' or after in 'אעה' or (c in 'בכ' and not quiet_start(letters, hint)) else ''
            elif SHEVA in letters[i - 1][1] or after == c:
                vowel = 'e'
            elif fronted and (i == 1 and letters[0][0] == 'ו' and c in 'בכל' and after in 'אעה' or DAGESH in marks and (c in SONORANT or after in 'אעה') or c in SONORANT and i == 1 and letters[0][0] == 'ו'):
                vowel = 'e'
        out.append([sound, 'o' if i in small else vowel, mark])
    # "o" written as qamats: before a hataf qamats, or where the guess says so
    vowels = [x for x in out if x[1]]
    for i, x in enumerate(vowels):
        if x[2] == QAMATS and (
            i + 1 < len(vowels) and vowels[i + 1][2] == '\u05b3' or len(hint) == len(vowels) and hint[i][1] == 'o' and hint[i][0][-1:] == x[0][-1:]
        ):
            x[1] = 'o'
    if not vowels:
        return ''.join(x[0] for x in out)
    # the stress: as guessed for the same vowels; otherwise at the end, but for the words that end lightly
    stressed = len(vowels) - 1
    same = [h[1] for h in hint] == [x[1] for x in vowels] and any(h[2] for h in hint)
    a, b = (vowels[-2][2] if len(vowels) > 1 else ''), vowels[-1][2]
    closed = not out[-1][1]
    if len(vowels) > 1 and (
        b == 'furtive'
        or re.search(f'{PATACH}{DAGESH}?יִ[א-ת]$', word)  # עֵינַיִם
        or re.search(f'({SHEVA}(תִּי|נוּ|תָּ)|ִינוּ|{SEGOL}יהָ|ִיהָ)$', word)  # שָׁמַרְנוּ, קָנִינוּ
        or re.search('^(ו\u05b0)?ה[\u05b4\u05b5].*\u05b4\u05bc?י[א-ת]\u05bc?(ו\u05bc|\u05b8ה)$', word)  # הִגִּיעוּ
    ):
        stressed -= 1
    elif same and not (closed and b == TSERE and a == '\u05b9') and not any(h[2] and x[2] in HATAF for h, x in zip(hint, vowels)):
        stressed = next(i for i, h in enumerate(hint) if h[2])
    elif len(vowels) > 1 and closed:
        carrier = letters[-2][0]
        stressed -= (b == SEGOL and not re.search('[הכת]ּ?ֶ[םן]$', word)) or (
            b == PATACH and (carrier in 'אהחע' and a in (PATACH, SEGOL, '\u05b9') or letters[-1][0] in 'חע' and a in (SEGOL, '\u05b9') and SHEVA not in letters[-3][1])
        )
    vowels[stressed][1] = 'ˈ' + vowels[stressed][1]
    return re.sub('ʔ$', '', ''.join(x[0] + x[1] for x in out))


def bones(sounds):
    return re.sub('[aeiouˈʔhj]', '', sounds)


def read(text, guess):
    """The guess for a whole sentence, with every pointed word said by its nikud.

    >>> read('הַכַּדּוּר אָדֹם, 12 ילדים.', 'hakadˈoʁ ʔadˈam, ʃnˈem ʔasˈaʁ jeladˈim.')
    'hakadˈuʁ ʔadˈom, ʃnˈem ʔasˈaʁ jeladˈim.'
    """
    from difflib import SequenceMatcher
    from functools import lru_cache

    said = re.findall(r'[^\s\u05be–-]+|[\s\u05be–-]+', re.sub('</?he>', '', guess))
    at = [i for i, s in enumerate(said) if any(c in IPA for c in s)]
    words = [w for w in re.split(r'[\s\u05be–-]+', text) if re.search('[א-ת0-9₪+×=−]', w)]

    @lru_cache(None)
    def match(i, j):
        """The best way to lay words i… on the sounds j…; a number may take several."""
        if i == len(words):
            return (0 if j == len(at) else -9, ())
        best = (-99, ())
        pointed = POINTED.search(words[i])
        for n in (1,) if pointed else range(0 if re.fullmatch(r'\W+', words[i]) else 1, 9):
            if j + n > len(at):
                break
            rest = match(i + 1, j + n)
            alike = SequenceMatcher(None, bones(say(''.join(WORD.findall(words[i])))), bones(said[at[j]])).ratio() if pointed else 0
            if rest[0] + alike > best[0]:
                best = (rest[0] + alike, ((i, j) if pointed else None, *rest[1]))
        return best

    score, pairs = match(0, 0)
    if score < 0:
        raise ValueError(f'{text} | {guess}')
    for pair in filter(None, pairs):
        word, sounds = words[pair[0]], said[at[pair[1]]]
        core = re.search(f'[{IPA}](.*[{IPA}])?', sounds)
        said[at[pair[1]]] = sounds[: core.start()] + say(''.join(WORD.findall(word)), core[0]) + sounds[core.end():]
    return ''.join(said)
