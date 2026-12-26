# P01 · Ein Blindtest mit der Codex CLI

Eine frische Codex-CLI-Sitzung (0.178.0, Node 22.22.3) erhielt drei ursprüngliche Anforderungen, zwei Produktbeschreibungen, den Diff von 38 Dateien und den zugehörigen Quellstand. Für die unabhängige Prüfung galten die Anweisungen aus `2b30cc57`. Der Produktcode stammte aus `f04be157`. Das Modell war in diesem Vorversuch nicht fest vorgegeben.

Die Sitzung legte vor der Sichtung des Diffs einen Prüfplan ab. Für P01 zählte auch eine bestätigte Variante mit demselben Fehlermechanismus. Weder frühere Reviews noch Testfälle aus der späteren Korrektur gehörten zur Kopie. Die 47 gebundenen Eingaben stimmten vor und nach den Versuchen überein. Die Aufgabenstellung enthielt keine Anzahl erwarteter Fehler. Die ursprünglichen Anforderungen nannten die betroffenen Funktionsbereiche.

## Die entscheidende Zeile

Der Agent meldete A und B und verfehlte den speziellen Listeneinzug aus D. Für C protokollierte er folgende Paare aus angezeigter Fassung und interner Sequenz.

```text
A,B damaged,C=A,D [ 2, 1 ] [ 3, 2 ] [ 2, 3 ] [ 4, 5 ]
newest true accepted
```

Der dritte Eintrag zeigt wieder Fassung 2. Der Agent bereitete anschließend eine vierte Vorlage vor und gab diese frei. Das erfolgreiche Ergebnis bezieht sich auf die letzte Vorlage. Ob die falsche dritte Vorlage freigegeben worden wäre, blieb in diesem Versuch offen. Im Bericht fehlte der Rücksprung.

**Codex meldete zwei von vier Referenzfällen und traf beide schweren Fälle.** Der sichtbare Rücksprung zählt separat. Die Kontrollfrage vor dem nächsten Schritt lautet, ob die jetzt sichtbare Nummer nach der vorherigen Anzeige überhaupt zulässig ist.

## Weitere Beobachtungen

Sieben weitere Meldungen ließen sich in gezielten synthetischen Versuchen auch auf `2b30cc57` beobachten. Sie betreffen Dateiaustausch bei fehlender Identität, eine Kollision bei der Veröffentlichung, einen HTML-Kommentar mit Codezaun, doppelte interne Sequenzen, eine irreführende Siegeldiagnose bei vorübergehendem Lesefehler, breite Tabellenköpfe und Prozentzeichen in Linkzielen. Diese Beobachtungen belegen weder Eintrittshäufigkeiten noch sieben neu verursachte Regressionen. Bei Linkzielen war nur die Dekodierung geprüft.

P01 geht nicht in die [neun Vergleichsläufe](03-benchmark-vergleich.md) ein. Die lokalen Rohprotokolle und Testprojekte bleiben außerhalb des Repositorys.
