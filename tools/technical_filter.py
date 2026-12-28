"""Shared rule: is a Wiktionary sense research-paper vocabulary or an obscure regional/cultural term?

Used by build-definitions.py, which lists the words to drop in
tools/technical-words.txt (filter.py then removes them from the dictionary).

A meaning is "technical" when Wiktionary files it under a science or medicine
topic (chemistry, pharmacology, anatomy, taxonomy, mineralogy, ...), puts it in
a category like "Pharmaceutical drugs" or "Alkaloids", or its gloss reads like
one ("an alkaloid isolated from…", "a drug used to treat…", "a genus of…").
A meaning is "regional/cultural" when it's labelled with a smaller English
variety (South Africa, India, the Philippines, …), or its gloss describes a
custom of one people or religion ("Among the Xhosa, …", "In Hinduism, …"),
e.g. "abakwetha".
A meaning is a "foreign symbol" when it names a letter, diacritic or numeral of
another writing system ("The letter ض in the Arabic script" = daad, kasra,
koppa, hwair) or a number from another counting system (Cumbrian sheep
counting, duodecimal "dek").

A word is removed only when ALL its meanings are like that (a "plural of …"
counts as its base word), and never when it's familiar: in SCOWL sizes 10-60,
which have lists of their own for American, British and Canadian spellings
(so aspirin, virus, penguin, kimono stay), or made of familiar parts
(rock+slide, re+operation, aerosol+ize).
"""
import re

TECH_TOPICS = {
    'chemistry', 'organic-chemistry', 'inorganic-chemistry', 'biochemistry', 'pharmacology', 'pharmacy',
    'medicine', 'pathology', 'anatomy', 'physiology', 'genetics', 'molecular-biology', 'cytology',
    'microbiology', 'immunology', 'biology', 'zoology', 'botany', 'mycology', 'entomology', 'ichthyology',
    'taxonomy', 'mineralogy', 'geology', 'petrology', 'crystallography', 'surgery', 'neuroscience',
    'neurology', 'oncology', 'cardiology', 'dermatology', 'virology', 'bacteriology', 'histology',
    'embryology', 'endocrinology', 'hematology', 'haematology', 'ophthalmology', 'toxicology',
    'paleontology', 'palaeontology', 'biotechnology', 'physics', 'nuclear-physics', 'particle-physics',
    'quantum-mechanics', 'astronomy', 'astrophysics', 'arachnology', 'herpetology', 'malacology',
    'phycology', 'parasitology', 'epidemiology', 'radiology', 'urology', 'gynecology', 'obstetrics',
    'psychiatry', 'cladistics', 'phylogenetics', 'bryology', 'lichenology', 'protistology', 'petrography',
    'geochemistry', 'materials-science', 'metallurgy', 'cell-biology', 'proteomics', 'enzymology',
}
TECH_CATEGORY = re.compile(
    r'\b(pharmaceutical drugs|drugs|organic compounds|inorganic compounds|chemical compounds|compounds|'
    r'alkaloids|enzymes|proteins|hormones|amino acids|minerals|chemical elements|diseases|'
    r'medical signs and symptoms|anatomy|genes|taxonomic names|bacteria|viruses|toxins|pesticides|'
    r'isotopes|polymers|carbohydrates|lipids|terpenes|glycosides|steroids|vitamins|organic chemistry|'
    r'inorganic chemistry|biochemistry|pharmacology|surgery|pathology|medicine|physical chemistry)\b',
    re.I,
)
TECH_GLOSS = re.compile(
    r'\b(alkaloid|metabolite|compound|drug|medication|antibiotic|antiviral|antiretroviral|antifungal|'
    r'analgesic|enzyme|protein|peptide|receptor|antagonist|agonist|inhibitor|analogue|derivative|hormone|'
    r'steroid|isomer|ester|amine|polymer|glycoside|terpene|genus|subgenus|taxonomic|subfamily|species of|'
    r'chemical formula|molecule|nucleotide|chromosome|bacteri\w*|virus|neuron|tissue|lesion|syndrome|'
    r'inflammation|tumou?r|carcinoma|ferment\w*|isolated from|IUPAC|-yl)\b',
    re.I,
)
REGIONS = {
    'South-Africa', 'India', 'Indian', 'Philippines', 'Nigeria', 'Singapore', 'Malaysia', 'Hawaii',
    'Pakistan', 'Ghana', 'Kenya', 'Caribbean', 'Jamaica', 'Trinidad-and-Tobago', 'Guyana', 'Sri-Lanka',
    'Bangladesh', 'Nepal', 'Hong-Kong', 'Brunei', 'Zimbabwe', 'Uganda', 'Tanzania', 'Botswana', 'Zambia',
    'Malawi', 'Namibia', 'Liberia', 'Sierra-Leone', 'Cameroon', 'Fiji', 'Papua-New-Guinea', 'Mauritius',
    'Bermuda', 'Bahamas', 'Belize', 'Barbados', 'Guam', 'Puerto-Rico', 'Cajun', 'Gullah', 'Hiberno-English',
}
CULTURE = re.compile(
    r'\b(ritual|ceremon\w*|initiat\w*|traditional|tribe|tribal|festival|deity|god|goddess|Hindu\w*|'
    r'Muslim|Islam\w*|Buddhis\w*|Sikh\w*|Jain\w*|clan|shaman|caste)\b',
    re.I,
)
RELIGION_CATEGORY = re.compile(r'Hinduism|Buddhism|Islam|Jainism|Sikhism|mytholog', re.I)
# A named people or tradition: with ritual/tradition wording it marks a culture-specific term.
PEOPLES = re.compile(
    r'\b(Xhosa|Zulu|Sotho|Tswana|Swahili|Maori|Māori|Aboriginal|Inuit|Navajo|Hopi|Cherokee|Lakota|Yoruba|Igbo|'
    r'Hausa|Akan|Ashanti|Bantu|Tamil|Bengali|Punjabi|Gujarati|Hindu|Sikh|Jain|Parsi|Zoroastrian|Shinto|Ainu|'
    r'Tibetan|Mongol|Bedouin|Berber|Tuareg|Hmong|Javanese|Balinese|Filipino|Tagalog|Hawaiian|Samoan|Tongan|'
    r'Fijian|Polynesian|Melanesian|Afrikaner|Romani)\b'
)
CULTURE_LEAD = re.compile(
    r'^(Among|In) (the )?(Xhosa|Zulu|Maori|Māori|Inuit|Yoruba|Igbo|Hindu\w*|Buddhis\w*|Islam\w*|Jain\w*|'
    r'Sikh\w*|Shinto\w*|Tao\w*|Zoroastrian\w*|Aboriginal|Polynesian|Hawaiian)'
)


# Writing systems other than the English alphabet (incl. letters dropped from it: eth, wynn, yogh).
SCRIPTS = (
    r"(Arabic|Hebrew|Greek|Cyrillic|Glagolitic|Coptic|Syriac|Aramaic|Phoenician|Semitic|Proto-Canaanite|"
    r"Devanagari|Indic|Brahmic|Bengali|Gurmukhi|Gujarati|Tamil|Telugu|Kannada|Malayalam|Sinhala|Tibetan|Thai|"
    r"Lao|Khmer|Burmese|Javanese|Georgian|Armenian|Ethiopic|Ge'ez|Hangul|hangul|Korean|Japanese|kana|"
    r"hiragana|katakana|kanji|Chinese|Runic|runic|futhark|Ogham|Gothic|Tifinagh|Persian|Urdu|Pashto|"
    r"Ottoman|Old English|Middle English|Old Norse|Mongolian|Cherokee|Etruscan|Linear B)"
)
LETTERISH = r"(letters?|diacritic\w*|diacritical marks?|vowel (points?|signs?|marks?)|syllabograms?|runes?|numerals?)"
# "letter ... Arabic script" or "Arabic letter ..." within one clause
FOREIGN_SYMBOL_GLOSS = re.compile(
    rf"\b{LETTERISH}\b[^.;:]{{0,60}}\b{SCRIPTS}\b|\b{SCRIPTS}\b[^.;:]{{0,40}}\b{LETTERISH}\b"
)
FOREIGN_CHARACTER = re.compile(
    r"\b(Runic|runic|Chinese|Han|kanji|kana|hiragana|katakana) characters?\b|\bcharacters? (of|in|from) the \w+ (script|alphabet|syllabary)\b"
)
# Describes a letter/sound and shows it in another script: "In Iranian Persian ـِ represents the vowel /e/"
NON_LATIN_CHAR = re.compile(r"[\u0370-\u03ff\u0400-\u052f\u0590-\u05ff\u0600-\u06ff\u0700-\u074f\u0900-\u0dff\u0e00-\u0eff\u10a0-\u10ff\u1100-\u11ff\u1200-\u137f\u16a0-\u16ff\u3040-\u30ff\uac00-\ud7af]")
SOUNDISH = re.compile(r"\b(letter|vowel|consonant|diacritic\w*|represents|pronounced|transliterat\w*)\b", re.I)
FOREIGN_SYMBOL_CATEGORY = re.compile(r"^(?!Latin |English )[\w' -]+ letter names$")
FOREIGN_NUMBER_GLOSS = re.compile(r"\b(sheep[- ]counting|counting rhyme|duodecimal|dozenal)\b", re.I)


def is_foreign_symbol(gloss, categories):
    """Is this meaning just the name of a letter, sound or number of another language or script
    (by Wiktionary's categories, or what the definition says)?
    """
    g = gloss or ''
    return (
        any(FOREIGN_SYMBOL_CATEGORY.search(c) for c in categories)
        or bool(FOREIGN_SYMBOL_GLOSS.search(g))
        or bool(FOREIGN_CHARACTER.search(g))
        or (bool(NON_LATIN_CHAR.search(g)) and bool(SOUNDISH.search(g)))
        or bool(FOREIGN_NUMBER_GLOSS.search(g))
    )


def is_technical(gloss, topics, categories):
    """Is this meaning technical: a specialist term, by Wiktionary's topics or categories, or by
    the wording of the definition?
    """
    return (
        bool(set(topics) & TECH_TOPICS)
        or any(TECH_CATEGORY.search(c) for c in categories)
        or bool(TECH_GLOSS.search(gloss or ''))
    )


def is_regional(gloss, tags, categories):
    """Is this meaning tied to one region or culture: a regional tag, a definition that opens by
    naming the culture, or one about a people's or religion's customs?
    """
    g = gloss or ''
    return (
        bool(set(tags) & REGIONS)
        or bool(CULTURE_LEAD.search(g))
        or (bool(CULTURE.search(g)) and (bool(PEOPLES.search(g)) or any(RELIGION_CATEGORY.search(c) for c in categories)))
    )


PREFIXES = ('re', 'un', 'non', 'over', 'under', 'out', 'mis', 'pre', 'anti', 'counter')
SUFFIXES = ('s', 'es', 'ed', 'd', 'ing', 'er', 'ers', 'ly', 'ness', 'ize', 'ise', 'ized', 'ised', 'izes',
            'ises', 'izing', 'ising', 'ization', 'isation', 'able', 'al', 'ally')


def is_familiar(word, familiar):
    """In the familiar list, or built from familiar parts (rock+slide, re+operation, aerosol+ize)."""
    if word in familiar:
        return True
    for i in range(4, len(word) - 3):
        if word[:i] in familiar and word[i:] in familiar:
            return True
    for p in PREFIXES:
        if word.startswith(p) and word[len(p):] in familiar:
            return True
    for s in SUFFIXES:
        stem = word[: -len(s)]
        if word.endswith(s) and len(stem) >= 4 and (stem in familiar or stem + 'e' in familiar):
            return True
    return False
