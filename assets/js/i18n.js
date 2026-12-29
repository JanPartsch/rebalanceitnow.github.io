(function (global) {
  'use strict';

  const en = {
    'meta.title': 'rebalanceItnow - Portfolio Rebalancing Calculator',
    'meta.description': 'Calculate the buy and sell orders needed to bring an investment portfolio back to its target allocation, including trading costs.',
    'app.tagline': 'Portfolio Rebalancing',
    'app.language': 'Language',
    'app.theme': 'Appearance',
    'theme.light': 'Light mode',
    'theme.dark': 'Dark mode',

    'page.title': 'Rebalancing Calculator',
    'page.lead': 'Enter your current positions and your desired allocation. The calculator determines the orders required to reach the target and takes trading costs into account. Your data is stored in this browser only.',

    'action.example': 'Load example',
    'action.export': 'Export',
    'action.import': 'Import',
    'action.reset': 'Reset',
    'action.addPosition': 'Add position',
    'action.addAsset': 'Add asset',
    'action.copyAssets': 'Copy assets from step 1',
    'action.normalize': 'Scale to 100%',
    'confirm.reset': 'Delete all positions, weights and settings?',
    'confirm.example': 'Replace your current entries with the example portfolio?',
    'error.import': 'The selected file could not be read. Please choose a file that was exported by this tool.',

    'current.title': 'Current Allocation',
    'current.desc': 'Market value of each position, e.g. as shown in your brokerage account.',
    'target.title': 'Desired Allocation',
    'target.desc': 'Target share of each asset. Assets from step 1 that are missing here are sold completely.',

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
    'settings.minTradeHint': 'Orders below this amount are skipped and the position stays unchanged. 0 means no minimum.',

    'result.title': 'Result',
    'result.desc': 'Updated automatically whenever you change an entry.',
    'kpi.current': 'Current value',
    'kpi.currentNote': 'Total of step 1',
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
    'trades.none': 'No orders needed. Your portfolio already matches the desired allocation.',
    'trades.step': 'Step',
    'trades.order': 'Order',
    'trades.amount': 'Amount',
    'trades.fee': 'Fee',
    'trades.balance': 'Cash balance',
    'trades.opening': 'Opening balance (deposit / withdrawal)',
    'trades.closing': 'Total and closing balance',
    'trades.note': 'Amounts exclude fees. A purchase requires the amount plus fee in cash, a sale yields the amount minus fee. To get the number of units, divide the amount by the current price.',
    'order.buy': 'Buy',
    'order.sell': 'Sell',

    'charts.title': 'Allocation Overview',
    'charts.desc': 'Hover over or select a segment to see its share and value. The centre shows the total portfolio value.',
    'chart.current': 'Current',
    'chart.target': 'Desired',
    'chart.after': 'After rebalancing',
    'chart.total': 'Total',
    'chart.positions': '{n} positions',
    'chart.empty': 'No positions',

    'details.title': 'Position Details',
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

    'notice.empty': 'Enter at least one position in step 1 (or a deposit) and at least one asset in step 2 to calculate the trades.',
    'notice.weights': 'The desired weights add up to {sum}. They need to total exactly 100% before the trades can be calculated.',
    'notice.unnamed': 'Rows without an asset name are ignored ({n}).',
    'notice.duplicate': '“{name}” is listed more than once. The entries are combined.',
    'notice.exceeds': 'The withdrawal and trading costs exceed the value of the portfolio.',
    'notice.buyNoDeposit': 'The “Buy only” method needs a deposit. Enter an amount under Settings → Deposit / withdrawal.',
    'notice.buyWithdrawal': 'A withdrawal requires selling. Switch the rebalancing method to “Buy and sell”.',
    'notice.residual': '{amount} remain uninvested because the possible orders are below the minimum order size or would not cover their fees.',

    'method.title': 'How the calculation works',
    'method.body':
      '<ol>' +
      '<li><strong>Value after rebalancing</strong> = current value + deposit − trading costs.</li>' +
      '<li><strong>Target value</strong> of an asset = value after rebalancing × target weight.</li>' +
      '<li><strong>Order amount</strong> = target value − current value. A positive amount is a purchase, a negative amount a sale.</li>' +
      '<li><strong>Fee</strong> per order = fixed fee + variable fee × order amount.</li>' +
      '<li><strong>Minimum order size:</strong> orders below the minimum are dropped. That position keeps its current value and the remaining assets are balanced among each other according to their target weights.</li>' +
      '</ol>' +
      '<p><strong>Buy only:</strong> the deposit less fees is invested in the assets that are furthest below their target. They are topped up until all purchased assets are equally close to their target. Since nothing is sold, the result can still differ from the desired allocation.</p>' +
      '<p>The tool does not consider taxes, exchange rates or fractional units.</p>',

    'footer.copyright': '© 2026 Jan Partsch. Created and maintained by Jan Partsch.',
    'footer.privacy': 'All entries are stored locally in your browser and are never transmitted.',
    'footer.font': 'Typeface: Inter, SIL Open Font License 1.1',
    'disclaimer.title': 'Disclaimer',
    'disclaimer.text': 'The results are estimates and not investment advice.',
    'noscript': 'This calculator requires JavaScript. Please enable it in your browser settings.'
  };

  const de = {
    'meta.title': 'rebalanceItnow - Rechner für Portfolio-Rebalancing',
    'meta.description': 'Berechnet die Kauf- und Verkaufsorders, mit denen ein Portfolio inklusive Transaktionskosten wieder auf seine Zielallokation gebracht wird.',
    'app.tagline': 'Portfolio-Rebalancing',
    'app.language': 'Sprache',
    'app.theme': 'Darstellung',
    'theme.light': 'Heller Modus',
    'theme.dark': 'Dunkler Modus',

    'page.title': 'Rebalancing-Rechner',
    'page.lead': 'Erfassen Sie Ihre aktuellen Positionen und Ihre Wunsch-Allokation. Der Rechner ermittelt die nötigen Orders und berücksichtigt dabei Transaktionskosten. Ihre Daten werden ausschließlich in diesem Browser gespeichert.',

    'action.example': 'Beispiel laden',
    'action.export': 'Exportieren',
    'action.import': 'Importieren',
    'action.reset': 'Zurücksetzen',
    'action.addPosition': 'Position hinzufügen',
    'action.addAsset': 'Asset hinzufügen',
    'action.copyAssets': 'Assets aus Schritt 1 übernehmen',
    'action.normalize': 'Auf 100 % skalieren',
    'confirm.reset': 'Alle Positionen, Gewichtungen und Einstellungen löschen?',
    'confirm.example': 'Aktuelle Eingaben durch das Beispielportfolio ersetzen?',
    'error.import': 'Die gewählte Datei konnte nicht gelesen werden. Bitte wählen Sie eine Datei, die mit diesem Tool exportiert wurde.',

    'current.title': 'Aktuelle Allokation',
    'current.desc': 'Marktwert jeder Position, z. B. laut Depotübersicht Ihrer Bank.',
    'target.title': 'Wunsch-Allokation',
    'target.desc': 'Zielanteil jedes Assets. Assets aus Schritt 1, die hier fehlen, werden vollständig verkauft.',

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
    'settings.minTradeHint': 'Orders unter diesem Betrag entfallen, die Position bleibt unverändert. 0 bedeutet kein Minimum.',

    'result.title': 'Ergebnis',
    'result.desc': 'Wird bei jeder Änderung automatisch aktualisiert.',
    'kpi.current': 'Aktueller Wert',
    'kpi.currentNote': 'Summe aus Schritt 1',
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
    'trades.none': 'Keine Orders nötig. Ihr Portfolio entspricht bereits der Wunsch-Allokation.',
    'trades.step': 'Schritt',
    'trades.order': 'Order',
    'trades.amount': 'Betrag',
    'trades.fee': 'Gebühr',
    'trades.balance': 'Kontostand',
    'trades.opening': 'Anfangsbestand (Einzahlung / Entnahme)',
    'trades.closing': 'Summe und Endbestand',
    'trades.note': 'Beträge verstehen sich ohne Gebühren. Ein Kauf benötigt Betrag plus Gebühr an Liquidität, ein Verkauf erlöst Betrag minus Gebühr. Die Stückzahl ergibt sich aus Betrag geteilt durch den aktuellen Kurs.',
    'order.buy': 'Kauf',
    'order.sell': 'Verkauf',

    'charts.title': 'Allokation im Überblick',
    'charts.desc': 'Bewegen Sie den Zeiger über ein Segment oder wählen Sie es aus, um Anteil und Wert zu sehen. In der Mitte steht der Gesamtwert des Portfolios.',
    'chart.current': 'Aktuell',
    'chart.target': 'Wunsch',
    'chart.after': 'Nach Rebalancing',
    'chart.total': 'Gesamt',
    'chart.positions': '{n} Positionen',
    'chart.empty': 'Keine Positionen',

    'details.title': 'Positionsdetails',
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

    'notice.empty': 'Erfassen Sie mindestens eine Position in Schritt 1 (oder eine Einzahlung) und mindestens ein Asset in Schritt 2, um die Trades zu berechnen.',
    'notice.weights': 'Die Gewichtungen ergeben {sum}. Sie müssen genau 100 % ergeben, bevor die Trades berechnet werden können.',
    'notice.unnamed': 'Zeilen ohne Asset-Namen werden ignoriert ({n}).',
    'notice.duplicate': '„{name}“ ist mehrfach erfasst. Die Einträge werden zusammengefasst.',
    'notice.exceeds': 'Entnahme und Transaktionskosten übersteigen den Wert des Portfolios.',
    'notice.buyNoDeposit': 'Die Methode „Nur kaufen“ benötigt eine Einzahlung. Tragen Sie unter Einstellungen → Einzahlung / Entnahme einen Betrag ein.',
    'notice.buyWithdrawal': 'Eine Entnahme erfordert Verkäufe. Wechseln Sie die Methode zu „Kaufen und verkaufen“.',
    'notice.residual': '{amount} bleiben uninvestiert, da die möglichen Orders unter der Mindestordergröße liegen oder ihre Gebühren nicht decken.',

    'method.title': 'So funktioniert die Berechnung',
    'method.body':
      '<ol>' +
      '<li><strong>Wert nach Rebalancing</strong> = aktueller Wert + Einzahlung − Transaktionskosten.</li>' +
      '<li><strong>Zielwert</strong> eines Assets = Wert nach Rebalancing × Zielgewichtung.</li>' +
      '<li><strong>Orderbetrag</strong> = Zielwert − aktueller Wert. Ein positiver Betrag ist ein Kauf, ein negativer ein Verkauf.</li>' +
      '<li><strong>Gebühr</strong> pro Order = fixe Gebühr + variable Gebühr × Orderbetrag.</li>' +
      '<li><strong>Mindestordergröße:</strong> Orders unter dem Minimum entfallen. Die Position behält ihren aktuellen Wert, die übrigen Assets werden im Verhältnis ihrer Zielgewichtungen untereinander ausgeglichen.</li>' +
      '</ol>' +
      '<p><strong>Nur kaufen:</strong> Die Einzahlung abzüglich Gebühren fließt in die Assets, die am weitesten unter ihrem Ziel liegen. Sie werden aufgefüllt, bis alle gekauften Assets gleich nah an ihrem Ziel liegen. Da nichts verkauft wird, kann das Ergebnis weiterhin von der Wunsch-Allokation abweichen.</p>' +
      '<p>Steuern, Wechselkurse und Stückelung werden nicht berücksichtigt.</p>',

    'footer.copyright': '© 2026 Jan Partsch. Erstellt und gepflegt von Jan Partsch.',
    'footer.privacy': 'Alle Eingaben werden lokal in Ihrem Browser gespeichert und niemals übertragen.',
    'footer.font': 'Schrift: Inter, SIL Open Font License 1.1',
    'disclaimer.title': 'Haftungsausschluss',
    'disclaimer.text': 'Die Ergebnisse sind Schätzungen und keine Anlageberatung.',
    'noscript': 'Dieser Rechner benötigt JavaScript. Bitte aktivieren Sie es in den Browsereinstellungen.'
  };

  global.I18N = { en, de };
})(window);
