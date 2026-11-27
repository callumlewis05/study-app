"""Spot checks of the Spanish and French verb tables (run with `npm test`, or `python -m unittest discover tests`)."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from practice_es import VERBS  # noqa: E402

BY_INFINITIVE = {verb["inf"]: verb for verb in VERBS}


def forms(infinitive, tense):
    return " ".join(BY_INFINITIVE[infinitive][tense])


class SpanishVerbTests(unittest.TestCase):
    def test_regular_verbs(self):
        self.assertEqual(forms("hablar", "pres"), "hablo hablas habla hablamos habláis hablan")
        self.assertEqual(forms("comer", "pret"), "comí comiste comió comimos comisteis comieron")
        self.assertEqual(forms("vivir", "subjunctive"), "viva vivas viva vivamos viváis vivan")
        self.assertEqual(forms("hablar", "imp"), "habla hable hablemos hablad hablen")

    def test_spelling_changes(self):
        self.assertEqual(BY_INFINITIVE["buscar"]["pret"][0], "busqué")
        self.assertEqual(BY_INFINITIVE["llegar"]["subjunctive"][0], "llegue")
        self.assertEqual(BY_INFINITIVE["empezar"]["pret"][0], "empecé")
        self.assertEqual(forms("seguir", "subjunctive"), "siga sigas siga sigamos sigáis sigan")

    def test_stem_changes(self):
        self.assertEqual(forms("pensar", "pres"), "pienso piensas piensa pensamos pensáis piensan")
        self.assertEqual(forms("dormir", "pret"), "dormí dormiste durmió dormimos dormisteis durmieron")
        self.assertEqual(forms("sentir", "subjunctive"), "sienta sientas sienta sintamos sintáis sientan")
        self.assertEqual(forms("jugar", "subjunctive"), "juegue juegues juegue juguemos juguéis jueguen")
        self.assertEqual(forms("pedir", "pres"), "pido pides pide pedimos pedís piden")

    def test_irregular_verbs(self):
        self.assertEqual(forms("tener", "pres"), "tengo tienes tiene tenemos tenéis tienen")
        self.assertEqual(forms("hacer", "pret"), "hice hiciste hizo hicimos hicisteis hicieron")
        self.assertEqual(forms("decir", "pret"), "dije dijiste dijo dijimos dijisteis dijeron")
        self.assertEqual(forms("ir", "imp"), "ve vaya vamos id vayan")
        self.assertEqual(forms("oír", "fut"), "oiré oirás oirá oiremos oiréis oirán")
        self.assertEqual(BY_INFINITIVE["volver"]["perf"][0], "he vuelto")
        self.assertIsNone(BY_INFINITIVE["poder"]["imp"])

    def test_reflexive_verbs(self):
        self.assertEqual(BY_INFINITIVE["acostarse"]["pres"][0], "me acuesto")
        self.assertEqual(BY_INFINITIVE["vestirse"]["pret"][2], "se vistió")
        self.assertEqual(BY_INFINITIVE["levantarse"]["perf"][3], "nos hemos levantado")
        self.assertIsNone(BY_INFINITIVE["levantarse"]["imp"])


class FrenchPasseComposeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        from practice import VERBS as FRENCH_VERBS

        cls.verbs = {verb["inf"]: verb for verb in FRENCH_VERBS}

    def test_avoir_verbs(self):
        self.assertEqual(self.verbs["parler"]["pc"][0], "ai parlé")
        self.assertEqual(self.verbs["parler"]["pc_subj"][0], "j'")
        self.assertEqual(self.verbs["prendre"]["pc"][3], "avons pris")
        self.assertEqual(self.verbs["devoir"]["participle"], "dû")

    def test_etre_verbs_agree(self):
        self.assertEqual(self.verbs["aller"]["pc"][0], "suis allé|suis allée")
        self.assertEqual(self.verbs["aller"]["pc_subj"][0], "je")
        self.assertEqual(self.verbs["tomber"]["pc"][5], "sont tombés|sont tombées")
        self.assertEqual(self.verbs["naître"]["pc"][2], "est né|est née")

    def test_reflexive_verbs(self):
        self.assertEqual(self.verbs["se lever"]["pc"][1], "t'es levé|t'es levée")
        self.assertEqual(self.verbs["s'habiller"]["pc"][3], "nous sommes habillés|nous sommes habillées")


if __name__ == "__main__":
    unittest.main()
