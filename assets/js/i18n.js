(function (global) {
  'use strict';

  const en = {
    'meta.title': 'rebalanceItnow',
    'meta.description': 'Calculate the buy and sell orders needed to bring an investment portfolio back to its target allocation, including trading costs.',
    'app.tagline': 'Portfolio Rebalancing',
    'app.language': 'Language',
    'app.theme': 'Appearance',
    'theme.light': 'Light mode',
    'theme.dark': 'Dark mode',

    'page.title': 'Rebalancing Calculator',
    'page.lead': 'Enter your current assets and your desired allocation. The calculator determines the orders required to reach the target and takes trading costs into account. Use “Export” to save your entries as a file on your device. “Import” loads such a file again, for example on another device, and replaces your current entries.',

    'action.example': 'Load example',
    'action.export': 'Export',
    'action.import': 'Import',
    'action.reset': 'Reset',
    'action.addAsset': 'Add asset',
    'action.copyAssets': 'Copy assets from step 2',
    'action.normalize': 'Scale to 100%',
    'confirm.reset': 'Delete all assets, weights and settings?',
    'confirm.example': 'Replace your current entries with the example portfolio?',
    'error.import': 'The selected file could not be read. Please choose a file that was exported by this tool.',

    'current.title': 'Current Allocation',
    'current.desc': 'Market value of each asset, e.g. as shown in your brokerage account.',
    'target.title': 'Desired Allocation',
    'target.desc': 'Target share of each asset. Assets from step 2 that are missing here are sold completely.',

    'col.asset': 'Asset',
    'col.value': 'Market value',
    'col.weight': 'Asset weight',
    'col.actions': 'Actions',
    'placeholder.asset': 'e.g. MSCI World ETF',
    'table.total': 'Total',
    'table.sum': 'Sum',
    'table.remove': 'Remove row',

    'weights.ok': 'The weights add up to 100%.',
    'weights.missing': '{diff} are still unassigned.',
    'weights.excess': 'The weights exceed 100% by {diff}.',

    'settings.title': 'Settings',
    'settings.desc': 'Parameters that are applied to the calculation.',
    'settings.currency': 'Currency',
    'settings.currencyHint': 'Used for display only. No exchange rates are applied.',
    'settings.mode': 'Rebalancing method',
    'mode.full': 'Buy and sell',
    'mode.fullHint': 'Sells overweight and buys underweight assets to reach the target exactly.',
    'mode.buy': 'Buy only',
    'mode.buyHint': 'Invests the deposit into underweight assets. Nothing is sold, so no gains are realised.',
    'settings.cashFlow': 'Deposit / withdrawal',
    'settings.cashFlowHint': 'Positive: new money to invest. Negative: amount to take out of the portfolio.',
    'settings.fixedFee': 'Fixed fee per order',
    'settings.fixedFeeHint': 'Flat amount your broker charges for every order.',
    'settings.percentFee': 'Variable fee per order',
    'settings.percentFeeHint': 'Percentage of the order amount, e.g. commission or spread.',
    'settings.minTrade': 'Minimum order size',
    'settings.minTradeHint': 'Orders below this amount are skipped and the asset stays unchanged. 0 means no minimum.',

    'result.title': 'Result',
    'result.desc': 'Updated automatically whenever you change an entry.',
    'result.hint': 'Estimate, not investment advice.',
    'kpi.current': 'Current value',
    'kpi.currentNote': 'Total of step 2',
    'kpi.cashFlow': 'Deposit / withdrawal',
    'kpi.cashFlowNote': 'From the settings',
    'kpi.fees': 'Trading costs',
    'kpi.feesNote': 'Fixed and variable fees of all orders',
    'kpi.after': 'Value after rebalancing',
    'kpi.afterNote': 'Current value + deposit − costs',
    'stat.orders': 'Orders',
    'stat.ordersNote': 'Number of buy and sell orders',
    'stat.volume': 'Order volume',
    'stat.volumeNote': 'Sum of all order amounts',
    'stat.devBefore': 'Max. deviation today',
    'stat.devAfter': 'Max. deviation after',
    'stat.devNote': 'Largest gap between actual and target share of a single asset',

    'trades.title': 'Needed Trades',
    'trades.desc': 'Execute the orders from top to bottom. Sales come first so that their proceeds are available for the purchases.',
    'trades.savePdf': 'Save as PDF',
    'trades.none': 'No orders needed. Your portfolio already matches the desired allocation.',
    'trades.step': 'Step',
    'trades.order': 'Order',
    'trades.amount': 'Amount',
    'trades.fee': 'Fee',
    'trades.balance': 'Cash balance',
    'trades.opening': 'Opening balance (deposit / withdrawal)',
    'trades.closing': 'Total and closing balance',
    'trades.note': 'Amounts exclude fees. A purchase requires the amount plus fee in cash, a sale yields the amount minus fee.',
    'order.buy': 'Buy',
    'order.sell': 'Sell',

    'charts.title': 'Allocation Overview',
    'charts.desc': 'Hover over or select a segment to see its share and value. The centre shows the total portfolio value.',
    'chart.current': 'Current',
    'chart.target': 'Desired',
    'chart.after': 'After rebalancing',
    'chart.total': 'Total',
    'chart.assets': '{n} assets',
    'chart.oneAsset': '1 asset',
    'chart.empty': 'No assets',

    'details.title': 'Asset Details',
    'details.desc': 'Deviation = share after rebalancing − target share, in percentage points (pp).',
    'col.currentValue': 'Current value',
    'col.currentShare': 'Current share',
    'col.targetShare': 'Target share',
    'col.order': 'Order',
    'col.afterValue': 'Value after',
    'col.afterShare': 'Share after',
    'col.deviation': 'Deviation',
    'asset.cash': 'Uninvested cash',
    'unit.pp': 'pp',

    'notice.empty': 'Enter at least one asset in step 2 (or a deposit) and at least one asset in step 3 to calculate the trades.',
    'notice.weights': 'The desired weights add up to {sum}. They need to total exactly 100% before the trades can be calculated.',
    'notice.unnamed': 'Rows without an asset name are ignored ({n}).',
    'notice.duplicate': '“{name}” is listed more than once. The entries are combined.',
    'notice.exceeds': 'The withdrawal and trading costs exceed the value of the portfolio.',
    'notice.buyNoDeposit': 'The “Buy only” method needs a deposit. Enter an amount under Settings → Deposit / withdrawal.',
    'notice.buyWithdrawal': 'A withdrawal requires selling. Switch the rebalancing method to “Buy and sell”.',
    'notice.residual': '{amount} remain uninvested because the possible orders are below the minimum order size or would not cover their fees.',
    'notice.minTradeIgnored': 'Some orders are below the minimum order size because the withdrawal and the fees could not be covered otherwise.',

    'method.title': 'How the calculation works',
    'method.body':
      '<ol>' +
      '<li><strong>Value after rebalancing</strong> = current value + deposit − trading costs.</li>' +
      '<li><strong>Target value</strong> of an asset = value after rebalancing × target weight.</li>' +
      '<li><strong>Order amount</strong> = target value − current value. A positive amount is a purchase, a negative amount a sale.</li>' +
      '<li><strong>Fee</strong> per order = fixed fee + variable fee × order amount.</li>' +
      '<li><strong>Minimum order size:</strong> orders below the minimum are dropped. That asset keeps its current value and the remaining assets are balanced among each other according to their target weights.</li>' +
      '</ol>' +
      '<p><strong>Buy only:</strong> the deposit less fees is invested in the assets that are furthest below their target. They are topped up until all purchased assets are equally close to their target. Since nothing is sold, the result can still differ from the desired allocation.</p>' +
      '<p>The tool does not consider taxes or exchange rates.</p>',

    'footer.copyright': '© 2027 Jan Partsch.',
    'footer.font': 'Typeface: Inter, SIL Open Font License 1.1',
    'disclaimer.title': 'Disclaimer',
    'disclaimer.advice': 'The results are estimates and do not constitute investment, tax or legal advice, nor a recommendation to buy or sell any financial instrument.',
    'disclaimer.liability': 'All information and calculations are provided without guarantee. No liability is accepted for their accuracy, completeness or timeliness.',
    'disclaimer.risk': 'Investments involve risks, including the loss of the capital invested. You are solely responsible for your investment decisions. Please check all figures before placing an order and seek professional advice if in doubt.',
    'imprint.title': 'Legal notice (Impressum)',
    'imprint.body':
      '<h3>Information pursuant to section 5 DDG (German Digital Services Act)</h3>' +
      '<p>Jan Vincent Partsch<br>Forststraße 21<br>74379 Ingersheim<br>Germany</p>' +
      '<h3>Contact</h3>' +
      '<p>Email: <a href="mailto:JanPartsch@outlook.com">JanPartsch@outlook.com</a></p>',
    'privacy.title': 'Privacy policy',
    'privacy.body':
      '<h3>1. Controller</h3>' +
      '<p>Jan Vincent Partsch<br>Forststraße 21<br>74379 Ingersheim<br>Germany<br>Email: <a href="mailto:JanPartsch@outlook.com">JanPartsch@outlook.com</a></p>' +
      '<h3>2. Hosting and server logs</h3>' +
      '<p>This website is provided through GitHub Pages, a service of GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA. When you open the page, GitHub processes technically necessary connection data. According to GitHub, the IP address of visitors is logged and stored for security purposes. The operator of this website has no access to these logs.</p>' +
      '<p>The legal basis is Art. 6(1)(f) GDPR. The legitimate interest is the secure and reliable provision of the website. Data may be transferred to the USA. Information on the storage period and the basis for the transfer can be found in the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">GitHub privacy statement</a>.</p>' +
      '<h3>3. Calculator entries and local storage</h3>' +
      '<p>Your entries are processed in your browser only and are not transmitted. As soon as you change entries or settings, they are saved in the local storage of your browser so that they are available on your next visit. This covers assets, weights, settings, language and appearance. The storage is necessary for this function requested by you (section 25(2) no. 2 TDDDG).</p>' +
      '<p>The data is kept until you delete it in your browser settings. “Reset” removes your assets and weights. Export, import and the creation of PDF files also take place on your device only.</p>' +
      '<h3>4. No cookies, no tracking</h3>' +
      '<p>The operator uses no cookies, no analytics or advertising services and no embedded third-party content. The typeface is delivered together with the website and is not loaded from a third party.</p>' +
      '<h3>5. Contact by email</h3>' +
      '<p>If you send an email, your details are processed to handle your request (Art. 6(1)(f) GDPR). They are deleted as soon as they are no longer needed for this purpose and no statutory retention obligations apply.</p>' +
      '<h3>6. Your rights</h3>' +
      '<p>Subject to the statutory requirements, you have the right of access, rectification, erasure, restriction of processing and data portability (Art. 15 to 20 GDPR).</p>' +
      '<p><strong>Right to object:</strong> You may object at any time, on grounds relating to your particular situation, to the processing of your data based on Art. 6(1)(f) GDPR (Art. 21 GDPR).</p>' +
      '<p>You may also lodge a complaint with a data protection supervisory authority, for example the <a href="https://www.baden-wuerttemberg.datenschutz.de/" rel="noopener">State Commissioner for Data Protection and Freedom of Information Baden-Württemberg</a>.</p>' +
      '<p>Last updated: December 2026</p>',
    'noscript': 'This calculator requires JavaScript. Please enable it in your browser settings.'
  };

  const de = {
    'meta.title': 'rebalanceItnow',
    'meta.description': 'Berechnet die Kauf- und Verkaufsorders, mit denen ein Portfolio inklusive Transaktionskosten wieder auf seine Zielallokation gebracht wird.',
    'app.tagline': 'Portfolio-Rebalancing',
    'app.language': 'Sprache',
    'app.theme': 'Darstellung',
    'theme.light': 'Heller Modus',
    'theme.dark': 'Dunkler Modus',

    'page.title': 'Rebalancing-Rechner',
    'page.lead': 'Erfassen Sie Ihre aktuellen Assets und Ihre Wunsch-Allokation. Der Rechner ermittelt die nötigen Orders und berücksichtigt dabei Transaktionskosten. Mit „Exportieren“ speichern Sie Ihre Eingaben als Datei auf Ihrem Gerät. Mit „Importieren“ laden Sie eine solche Datei wieder, zum Beispiel auf einem anderen Gerät. Ihre aktuellen Eingaben werden dabei ersetzt.',

    'action.example': 'Beispiel laden',
    'action.export': 'Exportieren',
    'action.import': 'Importieren',
    'action.reset': 'Zurücksetzen',
    'action.addAsset': 'Asset hinzufügen',
    'action.copyAssets': 'Assets aus Schritt 2 übernehmen',
    'action.normalize': 'Auf 100 % skalieren',
    'confirm.reset': 'Alle Assets, Gewichtungen und Einstellungen löschen?',
    'confirm.example': 'Aktuelle Eingaben durch das Beispielportfolio ersetzen?',
    'error.import': 'Die gewählte Datei konnte nicht gelesen werden. Bitte wählen Sie eine Datei, die mit diesem Tool exportiert wurde.',

    'current.title': 'Aktuelle Allokation',
    'current.desc': 'Marktwert jedes Assets, z. B. laut Depotübersicht Ihrer Bank.',
    'target.title': 'Wunsch-Allokation',
    'target.desc': 'Zielanteil jedes Assets. Assets aus Schritt 2, die hier fehlen, werden vollständig verkauft.',

    'col.asset': 'Asset',
    'col.value': 'Marktwert',
    'col.weight': 'Gewichtung',
    'col.actions': 'Aktionen',
    'placeholder.asset': 'z. B. MSCI World ETF',
    'table.total': 'Gesamt',
    'table.sum': 'Summe',
    'table.remove': 'Zeile entfernen',

    'weights.ok': 'Die Gewichtungen ergeben 100 %.',
    'weights.missing': '{diff} sind noch nicht verteilt.',
    'weights.excess': 'Die Gewichtungen überschreiten 100 % um {diff}.',

    'settings.title': 'Einstellungen',
    'settings.desc': 'Parameter, die in die Berechnung einfließen.',
    'settings.currency': 'Währung',
    'settings.currencyHint': 'Nur für die Anzeige. Es werden keine Wechselkurse angewendet.',
    'settings.mode': 'Rebalancing-Methode',
    'mode.full': 'Kaufen und verkaufen',
    'mode.fullHint': 'Verkauft übergewichtete und kauft untergewichtete Assets, bis das Ziel exakt erreicht ist.',
    'mode.buy': 'Nur kaufen',
    'mode.buyHint': 'Investiert die Einzahlung in untergewichtete Assets. Es wird nichts verkauft, daher werden keine Gewinne realisiert.',
    'settings.cashFlow': 'Einzahlung / Entnahme',
    'settings.cashFlowHint': 'Positiv: neues Geld zum Investieren. Negativ: Betrag, der dem Portfolio entnommen wird.',
    'settings.fixedFee': 'Fixe Gebühr pro Order',
    'settings.fixedFeeHint': 'Pauschalbetrag, den Ihr Broker für jede Order berechnet.',
    'settings.percentFee': 'Variable Gebühr pro Order',
    'settings.percentFeeHint': 'Prozentsatz des Orderbetrags, z. B. Provision oder Spread.',
    'settings.minTrade': 'Mindestordergröße',
    'settings.minTradeHint': 'Orders unter diesem Betrag entfallen, das Asset bleibt unverändert. 0 bedeutet kein Minimum.',

    'result.title': 'Ergebnis',
    'result.desc': 'Wird bei jeder Änderung automatisch aktualisiert.',
    'result.hint': 'Schätzung, keine Anlageberatung.',
    'kpi.current': 'Aktueller Wert',
    'kpi.currentNote': 'Summe aus Schritt 2',
    'kpi.cashFlow': 'Einzahlung / Entnahme',
    'kpi.cashFlowNote': 'Aus den Einstellungen',
    'kpi.fees': 'Transaktionskosten',
    'kpi.feesNote': 'Fixe und variable Gebühren aller Orders',
    'kpi.after': 'Wert nach Rebalancing',
    'kpi.afterNote': 'Aktueller Wert + Einzahlung − Kosten',
    'stat.orders': 'Orders',
    'stat.ordersNote': 'Anzahl der Kauf- und Verkaufsorders',
    'stat.volume': 'Ordervolumen',
    'stat.volumeNote': 'Summe aller Orderbeträge',
    'stat.devBefore': 'Max. Abweichung heute',
    'stat.devAfter': 'Max. Abweichung danach',
    'stat.devNote': 'Größte Differenz zwischen Ist- und Zielanteil eines einzelnen Assets',

    'trades.title': 'Notwendige Trades',
    'trades.desc': 'Führen Sie die Orders von oben nach unten aus. Verkäufe stehen zuerst, damit deren Erlös für die Käufe zur Verfügung steht.',
    'trades.savePdf': 'Als PDF speichern',
    'trades.none': 'Keine Orders nötig. Ihr Portfolio entspricht bereits der Wunsch-Allokation.',
    'trades.step': 'Schritt',
    'trades.order': 'Order',
    'trades.amount': 'Betrag',
    'trades.fee': 'Gebühr',
    'trades.balance': 'Kontostand',
    'trades.opening': 'Anfangsbestand (Einzahlung / Entnahme)',
    'trades.closing': 'Summe und Endbestand',
    'trades.note': 'Beträge verstehen sich ohne Gebühren. Ein Kauf benötigt Betrag plus Gebühr an Liquidität, ein Verkauf erlöst Betrag minus Gebühr.',
    'order.buy': 'Kauf',
    'order.sell': 'Verkauf',

    'charts.title': 'Allokation im Überblick',
    'charts.desc': 'Bewegen Sie den Zeiger über ein Segment oder wählen Sie es aus, um Anteil und Wert zu sehen. In der Mitte steht der Gesamtwert des Portfolios.',
    'chart.current': 'Aktuell',
    'chart.target': 'Wunsch',
    'chart.after': 'Nach Rebalancing',
    'chart.total': 'Gesamt',
    'chart.assets': '{n} Assets',
    'chart.oneAsset': '1 Asset',
    'chart.empty': 'Keine Assets',

    'details.title': 'Asset-Details',
    'details.desc': 'Abweichung = Anteil nach Rebalancing − Zielanteil, in Prozentpunkten (PP).',
    'col.currentValue': 'Aktueller Wert',
    'col.currentShare': 'Anteil aktuell',
    'col.targetShare': 'Zielanteil',
    'col.order': 'Order',
    'col.afterValue': 'Wert danach',
    'col.afterShare': 'Anteil danach',
    'col.deviation': 'Abweichung',
    'asset.cash': 'Nicht investiertes Guthaben',
    'unit.pp': 'PP',

    'notice.empty': 'Erfassen Sie mindestens ein Asset in Schritt 2 (oder eine Einzahlung) und mindestens ein Asset in Schritt 3, um die Trades zu berechnen.',
    'notice.weights': 'Die Gewichtungen ergeben {sum}. Sie müssen genau 100 % ergeben, bevor die Trades berechnet werden können.',
    'notice.unnamed': 'Zeilen ohne Asset-Namen werden ignoriert ({n}).',
    'notice.duplicate': '„{name}“ ist mehrfach erfasst. Die Einträge werden zusammengefasst.',
    'notice.exceeds': 'Entnahme und Transaktionskosten übersteigen den Wert des Portfolios.',
    'notice.buyNoDeposit': 'Die Methode „Nur kaufen“ benötigt eine Einzahlung. Tragen Sie unter Einstellungen → Einzahlung / Entnahme einen Betrag ein.',
    'notice.buyWithdrawal': 'Eine Entnahme erfordert Verkäufe. Wechseln Sie die Methode zu „Kaufen und verkaufen“.',
    'notice.residual': '{amount} bleiben uninvestiert, da die möglichen Orders unter der Mindestordergröße liegen oder ihre Gebühren nicht decken.',
    'notice.minTradeIgnored': 'Einige Orders liegen unter der Mindestordergröße, weil Entnahme und Gebühren sonst nicht gedeckt wären.',

    'method.title': 'So funktioniert die Berechnung',
    'method.body':
      '<ol>' +
      '<li><strong>Wert nach Rebalancing</strong> = aktueller Wert + Einzahlung − Transaktionskosten.</li>' +
      '<li><strong>Zielwert</strong> eines Assets = Wert nach Rebalancing × Zielgewichtung.</li>' +
      '<li><strong>Orderbetrag</strong> = Zielwert − aktueller Wert. Ein positiver Betrag ist ein Kauf, ein negativer ein Verkauf.</li>' +
      '<li><strong>Gebühr</strong> pro Order = fixe Gebühr + variable Gebühr × Orderbetrag.</li>' +
      '<li><strong>Mindestordergröße:</strong> Orders unter dem Minimum entfallen. Das Asset behält seinen aktuellen Wert, die übrigen Assets werden im Verhältnis ihrer Zielgewichtungen untereinander ausgeglichen.</li>' +
      '</ol>' +
      '<p><strong>Nur kaufen:</strong> Die Einzahlung abzüglich Gebühren fließt in die Assets, die am weitesten unter ihrem Ziel liegen. Sie werden aufgefüllt, bis alle gekauften Assets gleich nah an ihrem Ziel liegen. Da nichts verkauft wird, kann das Ergebnis weiterhin von der Wunsch-Allokation abweichen.</p>' +
      '<p>Steuern und Wechselkurse werden nicht berücksichtigt.</p>',

    'footer.copyright': '© 2027 Jan Partsch.',
    'footer.font': 'Schrift: Inter, SIL Open Font License 1.1',
    'disclaimer.title': 'Haftungsausschluss',
    'disclaimer.advice': 'Die Ergebnisse sind Schätzungen und keine Anlageberatung. Sie stellen auch keine Steuer- oder Rechtsberatung und keine Empfehlung zum Kauf oder Verkauf von Finanzinstrumenten dar.',
    'disclaimer.liability': 'Alle Angaben und Berechnungen erfolgen ohne Gewähr. Für ihre Richtigkeit, Vollständigkeit und Aktualität wird keine Haftung übernommen.',
    'disclaimer.risk': 'Geldanlagen sind mit Risiken verbunden, bis hin zum Verlust des eingesetzten Kapitals. Für Ihre Anlageentscheidungen sind Sie selbst verantwortlich. Bitte prüfen Sie alle Angaben, bevor Sie eine Order aufgeben, und holen Sie im Zweifel fachkundigen Rat ein.',
    'imprint.title': 'Impressum',
    'imprint.body':
      '<h3>Angaben gemäß § 5 DDG</h3>' +
      '<p>Jan Vincent Partsch<br>Forststraße 21<br>74379 Ingersheim<br>Deutschland</p>' +
      '<h3>Kontakt</h3>' +
      '<p>E-Mail: <a href="mailto:JanPartsch@outlook.com">JanPartsch@outlook.com</a></p>',
    'privacy.title': 'Datenschutzerklärung',
    'privacy.body':
      '<h3>1. Verantwortlicher</h3>' +
      '<p>Jan Vincent Partsch<br>Forststraße 21<br>74379 Ingersheim<br>Deutschland<br>E-Mail: <a href="mailto:JanPartsch@outlook.com">JanPartsch@outlook.com</a></p>' +
      '<h3>2. Hosting und Server-Protokolle</h3>' +
      '<p>Diese Webseite wird über GitHub Pages bereitgestellt, einen Dienst der GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA. Beim Aufruf der Seite verarbeitet GitHub technisch notwendige Verbindungsdaten. Nach Angaben von GitHub wird dabei die IP-Adresse der Besucher aus Sicherheitsgründen protokolliert und gespeichert. Der Betreiber dieser Webseite hat keinen Zugriff auf diese Protokolle.</p>' +
      '<p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte Interesse liegt in der sicheren und zuverlässigen Bereitstellung der Webseite. Dabei können Daten in die USA übertragen werden. Angaben zur Speicherdauer und zu den Grundlagen der Übermittlung enthält die <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">Datenschutzerklärung von GitHub</a>.</p>' +
      '<h3>3. Eingaben im Rechner und lokale Speicherung</h3>' +
      '<p>Ihre Eingaben werden ausschließlich in Ihrem Browser verarbeitet und nicht übertragen. Sobald Sie Eingaben oder Einstellungen ändern, werden diese im lokalen Speicher Ihres Browsers (Local Storage) abgelegt, damit sie beim nächsten Besuch wieder verfügbar sind. Gespeichert werden Assets, Gewichtungen, Einstellungen, Sprache und Darstellung. Die Speicherung ist für diese von Ihnen gewünschte Funktion erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG).</p>' +
      '<p>Die Daten bleiben gespeichert, bis Sie sie in den Einstellungen Ihres Browsers löschen. Mit „Zurücksetzen“ entfernen Sie Ihre Assets und Gewichtungen. Auch Export, Import und das Erstellen von PDF-Dateien finden nur auf Ihrem Gerät statt.</p>' +
      '<h3>4. Keine Cookies, kein Tracking</h3>' +
      '<p>Der Betreiber setzt keine Cookies, keine Analyse- oder Werbedienste und keine eingebetteten Inhalte Dritter ein. Die Schriftart wird zusammen mit der Webseite ausgeliefert und nicht von einem Drittanbieter geladen.</p>' +
      '<h3>5. Kontakt per E-Mail</h3>' +
      '<p>Wenn Sie eine E-Mail schreiben, werden Ihre Angaben zur Bearbeitung der Anfrage verarbeitet (Art. 6 Abs. 1 lit. f DSGVO). Sie werden gelöscht, sobald sie dafür nicht mehr benötigt werden und keine gesetzlichen Aufbewahrungspflichten bestehen.</p>' +
      '<h3>6. Ihre Rechte</h3>' +
      '<p>Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit (Art. 15 bis 20 DSGVO).</p>' +
      '<p><strong>Widerspruchsrecht:</strong> Sie können der Verarbeitung Ihrer Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen (Art. 21 DSGVO).</p>' +
      '<p>Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel beim <a href="https://www.baden-wuerttemberg.datenschutz.de/" rel="noopener">Landesbeauftragten für den Datenschutz und die Informationsfreiheit Baden-Württemberg</a>.</p>' +
      '<p>Stand: Dezember 2026</p>',
    'noscript': 'Dieser Rechner benötigt JavaScript. Bitte aktivieren Sie es in den Browsereinstellungen.'
  };

  global.I18N = { en, de };
})(window);
