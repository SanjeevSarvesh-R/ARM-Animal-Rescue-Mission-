"""
Emergency rules and species constraint engine for ARM First-Aid Chatbot.
Enforces:
1. Strict Dog and Cat scope restriction.
2. Immediate priority safety guidance for critical emergencies.
"""
import re

UNSUPPORTED_SPECIES = [
    r"\bbirds?\b", r"\bpigeons?\b", r"\bparrots?\b", r"\bcrows?\b", r"\bsparrows?\b",
    r"\bcows?\b", r"\bcattle\b", r"\bbuffalo(es)?\b", r"\bcal(f|ves)\b", r"\bbulls?\b",
    r"\bhorses?\b", r"\bpon(y|ies)\b", r"\bdonkeys?\b", r"\bmules?\b",
    r"\brabbits?\b", r"\bbunn(y|ies)\b", r"\bhares?\b",
    r"\bhamsters?\b", r"\bguinea pigs?\b", r"\bferrets?\b", r"\bchinchillas?\b",
    r"\bsnakes?\b", r"\blizards?\b", r"\bturtles?\b", r"\btortoises?\b", r"\breptiles?\b",
    r"\bsheep\b", r"\bgoats?\b", r"\bpigs?\b", r"\bswine\b", r"\bmonkeys?\b",
    # Birds and poultry (food words are excluded so "ate chicken bones" is not refused)
    r"\bbudgie(s|gars?)?\b", r"\bbudgerigars?\b", r"\bparakeets?\b", r"\bcockatiels?\b", r"\bcockatoos?\b",
    r"\blovebirds?\b", r"\bfinch(es)?\b", r"\bcanar(y|ies)\b", r"\bhens?\b", r"\broosters?\b",
    r"\bchick(en|ens)\b(?! (bones?|meat|breast|wings?|skin|liver|soup|broth|rice|food|nuggets?|pieces?))",
    r"\bducks?\b(?! (meat|bones?))", r"\bgeese\b", r"\bgoose\b", r"\bturkeys?\b(?! (meat|bones?|breast|skin))",
    r"\bpeacocks?\b", r"\bowls?\b", r"\beagles?\b", r"\bhawks?\b", r"\bpoultry\b",
    # Fish and aquatic pets
    r"\bgoldfish\b", r"\baquarium\b", r"\bfish tank\b", r"\bfish(es)?\b(?! (bones?|oil|hooks?|skin|food|treats?|meal))",
    # Small pets and wildlife
    r"\bgerbils?\b", r"\bhedgehogs?\b", r"\bsquirrels?\b", r"\bmice\b", r"\bmouse\b(?! (poison|bait|trap))",
    r"\brats?\b(?! (poison|bait|trap))", r"\bfrogs?\b", r"\bbats?\b", r"\bfox(es)?\b", r"\bdeer\b",
    r"\blambs?\b", r"\boxen\b", r"\bbullocks?\b", r"\bcamels?\b", r"\belephants?\b",
    r"\blivestock\b", r"\bmongoose\b", r"\bjackals?\b",
]

EMERGENCY_KEYWORDS = [
    # Bleeding
    (r"\b(uncontrolled|heavy|severe|profuse|spurting)\b.*\bbleed(ing)?\b|\bbleed(ing)?\b.*\b(won'?t stop|uncontrolled|severe|profusely)\b", "SEVERE_BLEEDING"),
    # Choking / Breathing
    (r"\bchok(ing|ed)\b|\bcan'?t breathe\b|\bdifficulty breathing\b|\blabored breathing\b|\bblue tongue\b|\bblue gums\b|\bsuffocat(ing|ion)\b", "CHOKING_BREATHING"),
    # Collapse / Unconscious / CPR
    (r"\bunconscious\b|\bcollaps(ed|ing)\b|\bnot breathing\b|\bno pulse\b|\bno heartbeat\b|\bcpr\b|\bcardiac arrest\b", "COLLAPSE_CPR"),
    # Bloat / GDV
    (r"\bbloat(ed|ing)?\b|\bgdv\b|\btrying to vomit.*nothing\b|\bdistended (belly|stomach|abdomen)\b|\bunproductive retch(ing)?\b", "BLOAT"),
    # Poisoning
    (r"\bpoison(ed|ing)?\b|\bswallowed (poison|antifreeze|bleach|rat bait|battery)\b|\bate (rat poison|lily|lilies|xylitol|chocolate|antifreeze|tylenol|ibuprofen)\b", "POISONING"),
    # Vehicular trauma / Accidents
    (r"\bhit by (a )?(car|vehicle|truck|bike)\b|\brun over\b|\bvehicular accident\b|\bfell from (balcony|roof|window)\b", "TRAUMA_ACCIDENT"),
    # Seizures
    (r"\bseiz(ing|ure|ures)\b|\bconvuls(ing|ion|ions)\b|\bviolent twitching\b", "SEIZURES"),
    # Heatstroke
    (r"\bheatstroke\b|\boverheated\b|\btemperature.*(105|106|107)\b|\blocked in (hot )?car\b", "HEATSTROKE"),
    # Urinary blockage
    (r"\b(cannot|can'?t|unable to) urinate\b|\bblocked (urinary|catheter|cat)\b|\bstraining in (litter box|to pee)\b", "URINARY_BLOCKAGE"),
    # Spinal / Paralysis
    (r"\bparalyz(ed|is)\b|\bcannot move (back|hind) legs\b|\bdragging (back|hind) legs\b|\bsaddle thrombus\b", "PARALYSIS"),
    # Eye Injury
    (r"\beye (punctured|popped|bleeding|swollen shut|blindness)\b|\bpenetrating eye\b", "EYE_INJURY"),
]

def check_species_restriction(message: str):
    """
    Checks if message asks about species other than dogs and cats.
    Returns (is_restricted, response_text).
    """
    msg_lower = message.lower()
    
    # Check if a supported species is also mentioned (e.g. "my dog and bird")
    has_dog = bool(re.search(r"\b(dog|puppy|canine|pup|dogs)\b", msg_lower))
    has_cat = bool(re.search(r"\b(cat|kitten|feline|kitty|cats)\b", msg_lower))

    for pattern in UNSUPPORTED_SPECIES:
        match = re.search(pattern, msg_lower)
        if match:
            animal_word = match.group(0).title()
            # If the user only asked about unsupported species:
            if not (has_dog or has_cat):
                return True, (
                    f"⚠️ **Species Scope Notice:**\n\n"
                    f"This chatbot is exclusively configured for **dog and cat first aid**, as our certified veterinary knowledge base contains protocols only for canines and felines.\n\n"
                    f"I cannot provide medical advice for **{animal_word}** or other non-canine/non-feline animals. "
                    f"Please contact a qualified veterinarian specializing in avian, exotic, or livestock care, or reach out to your local wildlife/animal rescue center immediately."
                )
    return False, None

def assess_emergency_level(message: str):
    """
    Detects critical emergencies and returns (is_emergency, emergency_type).
    """
    msg_lower = message.lower()
    for pattern, emergency_type in EMERGENCY_KEYWORDS:
        if re.search(pattern, msg_lower):
            return True, emergency_type
    return False, None

def get_emergency_disclaimer(emergency_type: str = None) -> str:
    """
    Returns prominent emergency disclaimer tailored to the situation.
    """
    return (
        "\n\n🚨 **CRITICAL EMERGENCY WARNING:**\n"
        "- This situation requires **immediate hands-on veterinary hospital intervention**.\n"
        "- The ARM First-Aid Chatbot provides preliminary stabilization advice only; **it is NOT an emergency dispatch service**.\n"
        "- Transport your pet immediately to the nearest 24/7 veterinary emergency hospital. Call ahead so the clinic staff can prepare for your arrival."
    )