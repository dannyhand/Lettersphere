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

A word is removed only when ALL its meanings are like that (a "plural of …"
counts as its base word), and never when it's familiar: in SCOWL sizes 10-60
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


def is_technical(gloss, topics, categories):
    return (
        bool(set(topics) & TECH_TOPICS)
        or any(TECH_CATEGORY.search(c) for c in categories)
        or bool(TECH_GLOSS.search(gloss or ''))
    )


def is_regional(gloss, tags, categories):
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
