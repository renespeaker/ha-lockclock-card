# Sperrbildschirm mit Wortuhr fürs Wall Panel

Eine Home-Assistant-Dashboard-Karte, die die Uhrzeit in Worten zeigt und dabei den Bildschirm sperrt. Entsperrt wird, indem man im Buchstabenfeld ein geheimes Wort antippt. Auf dem Bildschirm deutet nichts darauf hin. Gestaltet für 1280 × 1024 und auf andere Größen skaliert.

![Wortuhr](docs/vorschau.png)

| Abends | Ein Buchstabe angetippt | Neujahr |
| --- | --- | --- |
| ![Abends](docs/vorschau-abend.png) | ![Tippen](docs/vorschau-tippen.png) | ![Neujahr](docs/vorschau-neujahr.png) |

| Geburtstag | Weihnachten |
| --- | --- |
| ![Geburtstag](docs/vorschau-geburtstag.png) | ![Weihnachten](docs/vorschau-weihnachten.png) |

Namen und Daten in den Bildern sind erfunden.

## Was die Karte macht

- **Uhr:** auf fünf Minuten genau in Worten, die Punkte in den Ecken zählen die Minuten dazwischen.
- **Sperren:** Wer die Ansicht mit der Uhr öffnet, sperrt damit. Die Uhr füllt dann den ganzen Bildschirm und verdeckt auch Menüband und Seitenleiste. Am Panel (Linux-Rechner) ist der Mauszeiger dabei ausgeblendet. Am Panel geht es mit `after` auch von selbst, mit `entity` aus der Ferne. Die Sperre liegt über allen Ansichten und übersteht das Neuladen.
- **Entsperren:** Die Buchstaben des Wortes der Reihe nach antippen, egal an welcher Stelle im Feld. Vertippt heißt neu anfangen, es zählen immer die letzten Buchstaben. Nach fünf Sekunden Pause beginnt die Eingabe von vorn. Danach geht es zurück in die vorige Ansicht.
- **Glückwünsche:** „Happy New Year“ am 1.1. ab Mitternacht, „Frohe Weihnachten“ vom 24. bis 26.12., „Happy Birthday“ mit Namen an den eingetragenen Geburtstagen.
- **Silvester:** In den letzten zehn Sekunden vor Mitternacht zählt das Buchstabenfeld von 10 herunter, dann leuchten die Buchstaben zufällig bunt, bevor „Happy New Year“ erscheint. Zum Ausprobieren `?silvester-test` an die Adresse der Uhr-Ansicht hängen.
- **Klingel:** Öffnet [ha-cam-card](https://github.com/renespeaker/ha-cam-card) beim Klingeln die Kamera-Ansicht, ist nur diese frei. Nach dem Verlassen oder zwei Minuten ohne Berührung ist wieder gesperrt.
- **Warnungen und Nacht:** Das Eilband von ha-news-card bleibt sichtbar, die Nacht-Stufe von ha-sysinfo-card dunkelt auch die Uhr ab.

**Wichtig:** Das ist eine Sperre für die Bedienung am Panel, kein Schutz für Home Assistant. Das Wort steht lesbar in der YAML der Ansicht, und wer Zugriff auf den Browser oder den Rechner hat, kommt daran vorbei.

## Installation über HACS

1. HACS → ⋮ → Benutzerdefinierte Repositories → `https://github.com/renespeaker/ha-lockclock-card`, Typ **Dashboard**.
2. `ha-lockclock-card` herunterladen und das Dashboard neu laden.
3. Empfohlen: Einstellungen → Geräte & Dienste → Helfer → Helfer erstellen → **Schalter**, Name „Wandpanel Sperre“. Damit lässt sich das Panel vom Handy entsperren, falls jemand das Wort vergisst.
4. Neue Ansicht anlegen und [examples/wandpanel.yaml](examples/wandpanel.yaml) im YAML-Editor der Ansicht einfügen, Wort und Namen anpassen.
5. Die Ansicht am Panel einmal öffnen. Erst dann kennt das Panel die Einstellungen. Das gilt auch nach jeder Änderung.

## Optionen

| Option | Bedeutung | Standard |
| --- | --- | --- |
| `word` | geheimes Wort, 3 bis 20 Buchstaben (A bis Z, Ä, Ö, Ü). Ohne Wort ist die Karte nur eine Uhr | – |
| `after` | Minuten ohne Berührung, nach denen sich das Panel selbst sperrt | `0` (nie) |
| `entity` | Helfer `input_boolean`: an = gesperrt, aus = frei | – |
| `birthdays` | Liste mit `name` (bis 13 Buchstaben) und `date` („12.4.“) | – |
| `lock` | Wo `after` und `entity` wirken. `panel`: nur auf Linux-Rechnern, etwa einem Raspberry Pi. `always`: auf jedem Gerät. `never`: gar nicht sperren, nur Uhr | `panel` |
| `home` | Pfad nach dem Entsperren | vorige Ansicht |
| `theme`, `height` | `auto`, `light`, `dark`; Höhe der Karte | `auto`, Bildschirmhöhe |

Die Ansicht mit der Uhr sollte nicht die erste Ansicht des Dashboards sein, sonst sperrt jeder Neustart.

## Entwicklung

`npm install`, `npm test`. Vorschaubilder: `npm run build && NODE_PATH=$(npm root -g) node test/preview.mjs`.
