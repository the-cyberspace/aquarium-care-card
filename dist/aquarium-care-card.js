/*
 * Aquarium care card for Home Assistant
 * https://github.com/the-cyberspace/aquarium-care-card
 *
 * Maintenance at a glance for an aquarium: days since the last water change and when the next one is due,
 * a water change mode switch, temperature, TDS and other water values with your own limits, and recurring
 * maintenance tasks with a "done" button. Works with any entities: an input_datetime, date, datetime,
 * timestamp sensor or button for the dates, and any sensor for the water values.
 * The card only reads Home Assistant states and the Home Assistant history and calls Home Assistant actions
 * when you press a button; it makes no requests to other servers.
 *
 * MIT License, (c) 2026 the-cyberspace
 */
(() => {
  const ACC_VERSION = "0.5.1";
  const TAG = "aquarium-care-card";
  const DATE_DOMAINS = ["input_datetime", "date", "datetime", "sensor", "input_button", "button"];
  const MODE_DOMAINS = ["input_boolean", "switch"];
  const VALUE_DOMAINS = ["sensor", "number", "input_number"];
  const DAY = 86400000;

  const I18N = {
    en: {
      card_name: "Aquarium care card",
      card_description: "Water change rhythm, water change mode, water values and maintenance tasks of an aquarium.",
      default_title: "Aquarium",
      not_configured: "Choose the entity of the last water change, a water value or a maintenance task.",
      not_found: "Entity not found: {entity}",
      last_change: "Last water change",
      no_date: "No date yet",
      today: "Today",
      yesterday: "Yesterday",
      days_ago: "{n} days ago",
      day_ago: "1 day ago",
      due_in: "Next in {n} days",
      due_in_one: "Next tomorrow",
      due_today: "Due today",
      overdue: "Overdue by {n} days",
      overdue_one: "Overdue by 1 day",
      next_on: "Next: {date}",
      overdue_since: "Overdue since {date}",
      every: "every {n} days",
      sub_due_in: "Water change in {n} days",
      sub_due_in_one: "Water change tomorrow",
      sub_due_today: "Water change due today",
      sub_overdue: "Water change overdue",
      sub_ok: "All values within limits",
      sub_attention: "{n} value(s) need attention",
      mode_on: "Water change mode on",
      mode_since: "since {time} ({duration})",
      mode_start: "Start water change",
      mode_end: "End water change",
      mark_done: "Water change done",
      confirm: "Tap again to confirm",
      done: "Done",
      saved: "Saved",
      action_failed: "Action failed: {error}",
      temperature: "Temperature",
      tds: "TDS",
      too_low: "Too low",
      too_high: "Too high",
      in_range: "OK",
      range: "{min} to {max}",
      min_only: "min. {min}",
      max_only: "max. {max}",
      since_change: "{delta} since water change",
      forecast_on: "Limit reached around {date}",
      forecast_today: "Limit reached today",
      forecast_before: "before the next water change",
      fresh_title: "Fresh water!",
      fresh_drop: "TDS {from} → {to} ({pct})",
      fresh_plain: "Your fish are swimming in clean water again.",
      unavailable: "Unavailable",
      not_tested: "Not tested yet",
      no_reading: "No reading yet",
      tasks: "Maintenance",
      task_never: "never done",
      chart_label: "{name} over the last {hours} hours",
      legend_change: "Water change",
      legend_limit: "Limit",
      minutes: "{n} min",
      hours_minutes: "{h} h {m} min",
      e_name: "Title",
      e_icon: "Icon",
      e_section_change: "Water change",
      e_last_water_change: "Last water change (date, date and time, timestamp sensor or button)",
      e_water_change_interval: "Water change every (days)",
      e_water_change_mode: "Water change mode (input boolean or switch)",
      e_section_values: "Water values",
      e_temperature: "Temperature sensor",
      e_temperature_min: "Temperature min.",
      e_temperature_max: "Temperature max.",
      e_tds: "TDS sensor",
      e_tds_min: "TDS min.",
      e_tds_max: "TDS max.",
      e_forecast_entity: "Own forecast sensor (days until the TDS limit or a timestamp; empty = calculated by the card)",
      h_forecast_entity: "Already have a sensor that predicts the TDS limit? Then the card shows that one, so dashboard and automations agree.",
      e_parameters: "Other water values",
      e_param_entity: "Sensor",
      e_param_name: "Name",
      e_param_min: "Min.",
      e_param_max: "Max.",
      e_param_empty: "Text without a value",
      e_section_tasks: "Maintenance tasks",
      e_tasks: "Tasks",
      e_task_name: "Name",
      e_task_entity: "Last done (date, date and time, timestamp sensor or button)",
      e_task_interval: "Every (days)",
      e_task_icon: "Icon",
      e_task_next: "The entity holds the next due date (Done moves it on by the interval)",
      e_task_done: "Done runs this instead (input boolean, button, script or automation)",
      e_section_display: "Display",
      e_show_graph: "Show chart",
      e_graph_entity: "Chart sensor (empty = TDS, else temperature)",
      e_hours_to_show: "Chart hours",
      e_show_buttons: "Show buttons",
      e_celebrate: "Celebrate the water change day (bubbles and the TDS drop)",
      e_language: "Language (empty = Home Assistant)",
      h_last_water_change: "With an input_datetime, date or datetime entity the card can also set the date when you press \"Water change done\". A button entity is pressed instead.",
      h_parameters: "For example pH, nitrate or salinity. Values outside min. and max. are marked.",
      h_tasks: "For example cleaning the filter, adding fertiliser or replacing the carbon. Each task shows when it is due again.",
      err_config: "Invalid configuration.",
      err_entity: "The entity must be an entity ID such as input_datetime.aquarium_last_water_change.",
      err_list: "{key} must be a list.",
      err_number: "{key} must be a number.",
    },
    nl: {
      card_name: "Aquarium-onderhoudskaart",
      card_description: "Waterwisselritme, waterwisselmodus, waterwaarden en onderhoudstaken van een aquarium.",
      default_title: "Aquarium",
      not_configured: "Kies de entiteit van de laatste waterwissel, een waterwaarde of een onderhoudstaak.",
      not_found: "Entiteit niet gevonden: {entity}",
      last_change: "Laatste waterwissel",
      no_date: "Nog geen datum",
      today: "Vandaag",
      yesterday: "Gisteren",
      days_ago: "{n} dagen geleden",
      day_ago: "1 dag geleden",
      due_in: "Volgende over {n} dagen",
      due_in_one: "Volgende morgen",
      due_today: "Vandaag aan de beurt",
      overdue: "{n} dagen te laat",
      overdue_one: "1 dag te laat",
      next_on: "Volgende: {date}",
      overdue_since: "Te laat sinds {date}",
      every: "elke {n} dagen",
      sub_due_in: "Waterwissel over {n} dagen",
      sub_due_in_one: "Waterwissel morgen",
      sub_due_today: "Waterwissel vandaag",
      sub_overdue: "Waterwissel te laat",
      sub_ok: "Alle waarden binnen de grenzen",
      sub_attention: "{n} waarde(n) vragen aandacht",
      mode_on: "Waterwisselmodus aan",
      mode_since: "sinds {time} ({duration})",
      mode_start: "Waterwissel starten",
      mode_end: "Waterwissel beëindigen",
      mark_done: "Water gewisseld",
      confirm: "Tik nogmaals om te bevestigen",
      done: "Gedaan",
      saved: "Opgeslagen",
      action_failed: "Actie mislukt: {error}",
      temperature: "Temperatuur",
      tds: "TDS",
      too_low: "Te laag",
      too_high: "Te hoog",
      in_range: "Goed",
      range: "{min} tot {max}",
      min_only: "min. {min}",
      max_only: "max. {max}",
      since_change: "{delta} sinds waterwissel",
      forecast_on: "Grens bereikt rond {date}",
      forecast_today: "Grens vandaag bereikt",
      forecast_before: "vóór de volgende waterwissel",
      fresh_title: "Vers water!",
      fresh_drop: "TDS {from} → {to} ({pct})",
      fresh_plain: "Je vissen zwemmen weer in schoon water.",
      unavailable: "Niet beschikbaar",
      not_tested: "Nog niet getest",
      no_reading: "Nog geen meting",
      tasks: "Onderhoud",
      task_never: "nog nooit gedaan",
      chart_label: "{name} in de afgelopen {hours} uur",
      legend_change: "Waterwissel",
      legend_limit: "Grens",
      minutes: "{n} min",
      hours_minutes: "{h} u {m} min",
      e_name: "Titel",
      e_icon: "Pictogram",
      e_section_change: "Waterwissel",
      e_last_water_change: "Laatste waterwissel (datum, datum en tijd, tijdstempelsensor of knop)",
      e_water_change_interval: "Water wisselen elke (dagen)",
      e_water_change_mode: "Waterwisselmodus (invoer-boolean of schakelaar)",
      e_section_values: "Waterwaarden",
      e_temperature: "Temperatuursensor",
      e_temperature_min: "Temperatuur min.",
      e_temperature_max: "Temperatuur max.",
      e_tds: "TDS-sensor",
      e_tds_min: "TDS min.",
      e_tds_max: "TDS max.",
      e_forecast_entity: "Eigen voorspellingssensor (dagen tot de TDS-grens of een tijdstempel; leeg = de kaart rekent zelf)",
      h_forecast_entity: "Heb je al een sensor die de TDS-grens voorspelt? Dan toont de kaart die, zodat dashboard en automatiseringen hetzelfde zeggen.",
      e_parameters: "Andere waterwaarden",
      e_param_entity: "Sensor",
      e_param_name: "Naam",
      e_param_min: "Min.",
      e_param_max: "Max.",
      e_param_empty: "Tekst zonder waarde",
      e_section_tasks: "Onderhoudstaken",
      e_tasks: "Taken",
      e_task_name: "Naam",
      e_task_entity: "Laatst gedaan (datum, datum en tijd, tijdstempelsensor of knop)",
      e_task_interval: "Elke (dagen)",
      e_task_icon: "Pictogram",
      e_task_next: "De entiteit bevat de volgende keer (Gedaan schuift hem het interval op)",
      e_task_done: "Gedaan zet in plaats daarvan dit aan (input boolean, knop, script of automatisering)",
      e_section_display: "Weergave",
      e_show_graph: "Grafiek tonen",
      e_graph_entity: "Grafieksensor (leeg = TDS, anders temperatuur)",
      e_hours_to_show: "Uren in de grafiek",
      e_show_buttons: "Knoppen tonen",
      e_celebrate: "De waterwisseldag vieren (bubbels en de TDS-daling)",
      e_language: "Taal (leeg = Home Assistant)",
      h_last_water_change: "Met een input_datetime-, date- of datetime-entiteit zet de kaart ook de datum als je op \"Water gewisseld\" drukt. Een knopentiteit wordt in plaats daarvan ingedrukt.",
      h_parameters: "Bijvoorbeeld pH, nitraat of zoutgehalte. Waarden buiten min. en max. worden gemarkeerd.",
      h_tasks: "Bijvoorbeeld filter schoonmaken, bemesten of koolstof vervangen. Elke taak toont wanneer hij weer aan de beurt is.",
      err_config: "Ongeldige configuratie.",
      err_entity: "De entiteit moet een entiteit-ID zijn, zoals input_datetime.aquarium_last_water_change.",
      err_list: "{key} moet een lijst zijn.",
      err_number: "{key} moet een getal zijn.",
    },
    de: {
      card_name: "Aquarium-Pflegekarte",
      card_description: "Wasserwechsel-Rhythmus, Wasserwechselmodus, Wasserwerte und Wartungsaufgaben eines Aquariums.",
      default_title: "Aquarium",
      not_configured: "Wähle die Entität des letzten Wasserwechsels, einen Wasserwert oder eine Wartungsaufgabe.",
      not_found: "Entität nicht gefunden: {entity}",
      last_change: "Letzter Wasserwechsel",
      no_date: "Noch kein Datum",
      today: "Heute",
      yesterday: "Gestern",
      days_ago: "vor {n} Tagen",
      day_ago: "vor 1 Tag",
      due_in: "Nächster in {n} Tagen",
      due_in_one: "Nächster morgen",
      due_today: "Heute fällig",
      overdue: "{n} Tage überfällig",
      overdue_one: "1 Tag überfällig",
      next_on: "Nächster: {date}",
      overdue_since: "Überfällig seit {date}",
      every: "alle {n} Tage",
      sub_due_in: "Wasserwechsel in {n} Tagen",
      sub_due_in_one: "Wasserwechsel morgen",
      sub_due_today: "Wasserwechsel heute fällig",
      sub_overdue: "Wasserwechsel überfällig",
      sub_ok: "Alle Werte innerhalb der Grenzen",
      sub_attention: "{n} Wert(e) brauchen Aufmerksamkeit",
      mode_on: "Wasserwechselmodus an",
      mode_since: "seit {time} ({duration})",
      mode_start: "Wasserwechsel starten",
      mode_end: "Wasserwechsel beenden",
      mark_done: "Wasser gewechselt",
      confirm: "Zum Bestätigen erneut tippen",
      done: "Erledigt",
      saved: "Gespeichert",
      action_failed: "Aktion fehlgeschlagen: {error}",
      temperature: "Temperatur",
      tds: "TDS",
      too_low: "Zu niedrig",
      too_high: "Zu hoch",
      in_range: "OK",
      range: "{min} bis {max}",
      min_only: "min. {min}",
      max_only: "max. {max}",
      since_change: "{delta} seit Wasserwechsel",
      forecast_on: "Grenze voraussichtlich am {date}",
      forecast_today: "Grenze voraussichtlich heute",
      forecast_before: "vor dem nächsten Wasserwechsel",
      fresh_title: "Frisches Wasser!",
      fresh_drop: "TDS {from} → {to} ({pct})",
      fresh_plain: "Deine Fische schwimmen wieder in sauberem Wasser.",
      unavailable: "Nicht verfügbar",
      not_tested: "Noch nicht getestet",
      no_reading: "Noch kein Messwert",
      tasks: "Wartung",
      task_never: "noch nie erledigt",
      chart_label: "{name} in den letzten {hours} Stunden",
      legend_change: "Wasserwechsel",
      legend_limit: "Grenze",
      minutes: "{n} Min.",
      hours_minutes: "{h} Std. {m} Min.",
      e_name: "Titel",
      e_icon: "Symbol",
      e_section_change: "Wasserwechsel",
      e_last_water_change: "Letzter Wasserwechsel (Datum, Datum und Uhrzeit, Zeitstempelsensor oder Taste)",
      e_water_change_interval: "Wasserwechsel alle (Tage)",
      e_water_change_mode: "Wasserwechselmodus (Eingabe-Boolean oder Schalter)",
      e_section_values: "Wasserwerte",
      e_temperature: "Temperatursensor",
      e_temperature_min: "Temperatur min.",
      e_temperature_max: "Temperatur max.",
      e_tds: "TDS-Sensor",
      e_tds_min: "TDS min.",
      e_tds_max: "TDS max.",
      e_forecast_entity: "Eigener Prognosesensor (Tage bis zur TDS-Grenze oder ein Zeitstempel; leer = die Karte rechnet selbst)",
      h_forecast_entity: "Gibt es schon einen Sensor, der die TDS-Grenze vorhersagt? Dann zeigt die Karte diesen, damit Dashboard und Automationen übereinstimmen.",
      e_parameters: "Weitere Wasserwerte",
      e_param_entity: "Sensor",
      e_param_name: "Name",
      e_param_min: "Min.",
      e_param_max: "Max.",
      e_param_empty: "Text ohne Wert",
      e_section_tasks: "Wartungsaufgaben",
      e_tasks: "Aufgaben",
      e_task_name: "Name",
      e_task_entity: "Zuletzt erledigt (Datum, Datum und Uhrzeit, Zeitstempelsensor oder Taste)",
      e_task_interval: "Alle (Tage)",
      e_task_icon: "Symbol",
      e_task_next: "Die Entität enthält den nächsten Termin (Erledigt verschiebt ihn um das Intervall)",
      e_task_done: "Erledigt löst stattdessen dies aus (Input Boolean, Taste, Skript oder Automatisierung)",
      e_section_display: "Anzeige",
      e_show_graph: "Diagramm anzeigen",
      e_graph_entity: "Diagrammsensor (leer = TDS, sonst Temperatur)",
      e_hours_to_show: "Stunden im Diagramm",
      e_show_buttons: "Tasten anzeigen",
      e_celebrate: "Den Wasserwechseltag feiern (Blasen und der TDS-Rückgang)",
      e_language: "Sprache (leer = Home Assistant)",
      h_last_water_change: "Mit einer input_datetime-, date- oder datetime-Entität setzt die Karte auch das Datum, wenn du \"Wasser gewechselt\" drückst. Eine Tasten-Entität wird stattdessen gedrückt.",
      h_parameters: "Zum Beispiel pH, Nitrat oder Salzgehalt. Werte außerhalb von min. und max. werden markiert.",
      h_tasks: "Zum Beispiel Filter reinigen, düngen oder Kohle wechseln. Jede Aufgabe zeigt, wann sie wieder fällig ist.",
      err_config: "Ungültige Konfiguration.",
      err_entity: "Die Entität muss eine Entitäts-ID sein, zum Beispiel input_datetime.aquarium_last_water_change.",
      err_list: "{key} muss eine Liste sein.",
      err_number: "{key} muss eine Zahl sein.",
    },
    fr: {
      card_name: "Carte d'entretien d'aquarium",
      card_description: "Rythme des changements d'eau, mode changement d'eau, paramètres de l'eau et tâches d'entretien d'un aquarium.",
      default_title: "Aquarium",
      not_configured: "Choisissez l'entité du dernier changement d'eau, un paramètre de l'eau ou une tâche d'entretien.",
      not_found: "Entité introuvable : {entity}",
      last_change: "Dernier changement d'eau",
      no_date: "Pas encore de date",
      today: "Aujourd'hui",
      yesterday: "Hier",
      days_ago: "il y a {n} jours",
      day_ago: "il y a 1 jour",
      due_in: "Prochain dans {n} jours",
      due_in_one: "Prochain demain",
      due_today: "À faire aujourd'hui",
      overdue: "En retard de {n} jours",
      overdue_one: "En retard de 1 jour",
      next_on: "Prochain : {date}",
      overdue_since: "En retard depuis le {date}",
      every: "tous les {n} jours",
      sub_due_in: "Changement d'eau dans {n} jours",
      sub_due_in_one: "Changement d'eau demain",
      sub_due_today: "Changement d'eau aujourd'hui",
      sub_overdue: "Changement d'eau en retard",
      sub_ok: "Toutes les valeurs dans les limites",
      sub_attention: "{n} valeur(s) à surveiller",
      mode_on: "Mode changement d'eau activé",
      mode_since: "depuis {time} ({duration})",
      mode_start: "Commencer le changement d'eau",
      mode_end: "Terminer le changement d'eau",
      mark_done: "Eau changée",
      confirm: "Touchez encore pour confirmer",
      done: "Fait",
      saved: "Enregistré",
      action_failed: "Échec de l'action : {error}",
      temperature: "Température",
      tds: "TDS",
      too_low: "Trop bas",
      too_high: "Trop haut",
      in_range: "OK",
      range: "{min} à {max}",
      min_only: "min. {min}",
      max_only: "max. {max}",
      since_change: "{delta} depuis le changement d'eau",
      forecast_on: "Limite atteinte vers le {date}",
      forecast_today: "Limite atteinte aujourd'hui",
      forecast_before: "avant le prochain changement d'eau",
      fresh_title: "Eau fraîche !",
      fresh_drop: "TDS {from} → {to} ({pct})",
      fresh_plain: "Vos poissons nagent à nouveau dans une eau propre.",
      unavailable: "Indisponible",
      not_tested: "Pas encore testé",
      no_reading: "Pas encore de mesure",
      tasks: "Entretien",
      task_never: "jamais fait",
      chart_label: "{name} sur les {hours} dernières heures",
      legend_change: "Changement d'eau",
      legend_limit: "Limite",
      minutes: "{n} min",
      hours_minutes: "{h} h {m} min",
      e_name: "Titre",
      e_icon: "Icône",
      e_section_change: "Changement d'eau",
      e_last_water_change: "Dernier changement d'eau (date, date et heure, capteur d'horodatage ou bouton)",
      e_water_change_interval: "Changer l'eau tous les (jours)",
      e_water_change_mode: "Mode changement d'eau (booléen d'entrée ou interrupteur)",
      e_section_values: "Paramètres de l'eau",
      e_temperature: "Capteur de température",
      e_temperature_min: "Température min.",
      e_temperature_max: "Température max.",
      e_tds: "Capteur TDS",
      e_tds_min: "TDS min.",
      e_tds_max: "TDS max.",
      e_forecast_entity: "Capteur de prévision (jours jusqu'à la limite TDS ou horodatage ; vide = calculé par la carte)",
      h_forecast_entity: "Vous avez déjà un capteur qui prévoit la limite TDS ? La carte affiche alors celui-ci, pour que tableau de bord et automatisations concordent.",
      e_parameters: "Autres paramètres de l'eau",
      e_param_entity: "Capteur",
      e_param_name: "Nom",
      e_param_min: "Min.",
      e_param_max: "Max.",
      e_param_empty: "Texte sans valeur",
      e_section_tasks: "Tâches d'entretien",
      e_tasks: "Tâches",
      e_task_name: "Nom",
      e_task_entity: "Dernière fois (date, date et heure, capteur d'horodatage ou bouton)",
      e_task_interval: "Tous les (jours)",
      e_task_icon: "Icône",
      e_task_next: "L'entité contient la prochaine échéance (Fait la repousse de l'intervalle)",
      e_task_done: "Fait déclenche plutôt ceci (booléen, bouton, script ou automatisation)",
      e_section_display: "Affichage",
      e_show_graph: "Afficher le graphique",
      e_graph_entity: "Capteur du graphique (vide = TDS, sinon température)",
      e_hours_to_show: "Heures dans le graphique",
      e_show_buttons: "Afficher les boutons",
      e_celebrate: "Fêter le jour du changement d'eau (bulles et baisse du TDS)",
      e_language: "Langue (vide = Home Assistant)",
      h_last_water_change: "Avec une entité input_datetime, date ou datetime, la carte enregistre aussi la date quand vous appuyez sur \"Eau changée\". Une entité bouton est pressée à la place.",
      h_parameters: "Par exemple le pH, les nitrates ou la salinité. Les valeurs hors min. et max. sont signalées.",
      h_tasks: "Par exemple nettoyer le filtre, fertiliser ou remplacer le charbon. Chaque tâche indique quand elle est de nouveau à faire.",
      err_config: "Configuration invalide.",
      err_entity: "L'entité doit être un identifiant d'entité, par exemple input_datetime.aquarium_last_water_change.",
      err_list: "{key} doit être une liste.",
      err_number: "{key} doit être un nombre.",
    },
  };

  // ---------------------------------------------------------------------------------------------
  // Helpers

  const pageLang = () => (typeof document !== "undefined" && document.documentElement && document.documentElement.lang) || (typeof navigator !== "undefined" && navigator.language) || "en";
  const langOf = (hass, cfg) => {
    const l = String((cfg && cfg.language) || (hass && hass.locale && hass.locale.language) || (hass && hass.language) || "en").toLowerCase();
    const short = l.slice(0, 2);
    return I18N[short] ? short : "en";
  };
  const tr = (lang, key, vars) => {
    let s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    if (vars) for (const k of Object.keys(vars)) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const langTag = (hass, cfg) => {
    const own = cfg && typeof cfg.language === "string" ? cfg.language.trim() : "";
    if (own) {
      try { return Intl.getCanonicalLocales(own)[0]; } catch (e) { /* invalid tag: fall back to Home Assistant */ }
    }
    return (hass && hass.locale && hass.locale.language) || (hass && hass.language) || undefined;
  };
  const numLocale = (hass, cfg) => {
    const nf = hass && hass.locale && hass.locale.number_format;
    if (nf === "comma_decimal" || nf === "none") return "en-US";
    if (nf === "decimal_comma") return "de-DE";
    if (nf === "space_comma") return "fr-FR";
    if (nf === "system") return undefined;
    return langTag(hass, cfg);
  };
  const tzOf = (hass) => (hass && hass.locale && hass.locale.time_zone === "local") ? undefined : (hass && hass.config && hass.config.time_zone) || undefined;
  const hour12 = (hass) => {
    const f = hass && hass.locale && hass.locale.time_format;
    return f === "12" ? true : f === "24" ? false : undefined;
  };
  const isNum = (v) => v !== null && v !== undefined && typeof v !== "boolean" && String(v).trim() !== "" && Number.isFinite(Number(v));
  // a limit is a number or the entity id of a number/input_number/sensor that holds it (one source for card and automations)
  const isLimitEntity = (v) => typeof v === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(v.trim());
  const limitOf = (hass, v) => {
    if (isNum(v)) return Number(v);
    if (!isLimitEntity(v) || !hass || !hass.states) return null;
    const st = hass.states[v.trim()];
    return st && isNum(st.state) ? Number(st.state) : null;
  };
  // whole numbers from 100 up, one decimal below (TDS 399.7 -> 400, pH 6.84 -> 6.8)
  const roundish = (v) => (Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10);
  const domainOf = (id) => String(id || "").split(".")[0];
  const BAD = ["unknown", "unavailable", "", "none"];

  // calendar date [y, m, d] of a moment in a time zone (undefined = browser)
  const partsIn = (ms, tz) => {
    try {
      const p = {};
      for (const x of new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms))) p[x.type] = x.value;
      return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second };
    } catch (e) {
      const d = new Date(ms);
      return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), mi: d.getMinutes(), s: d.getSeconds() };
    }
  };
  const dayNo = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / DAY);
  const pad = (n) => String(n).padStart(2, "0");

  // Reads a date from a state. Returns { day: day number in the Home Assistant time zone, ms: moment (approximate for
  // a date without time) } or null. Accepts "2026-12-20", "2026-12-20 14:00:00" (local, input_datetime) and ISO
  // timestamps with an offset (timestamp sensors, datetime entities, the state of a button).
  const readDate = (state, tz) => {
    const s = String(state == null ? "" : state).trim();
    if (BAD.includes(s.toLowerCase())) return null;
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return { day: dayNo(+m[1], +m[2], +m[3]), ms: Date.parse(`${m[1]}-${m[2]}-${m[3]}T12:00:00`), dateOnly: true };
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (m) return { day: dayNo(+m[1], +m[2], +m[3]), ms: Date.parse(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6] || "00"}`) };
    const ms = Date.parse(s);
    if (!Number.isFinite(ms)) return null;
    const p = partsIn(ms, tz);
    return { day: dayNo(p.y, p.m, p.d), ms };
  };
  const todayNo = (tz, now) => { const p = partsIn(now, tz); return dayNo(p.y, p.m, p.d); };

  // due status from a date and an interval in days
  const dueOf = (date, interval, tz, now) => {
    if (!date) return null;
    const ago = Math.max(0, todayNo(tz, now) - date.day);
    if (!(interval > 0)) return { ago, left: null, level: "" };
    const left = interval - ago;
    return { ago, left, frac: Math.max(0, Math.min(1, ago / interval)), level: left < 0 ? "error" : left <= 1 ? "warning" : "" };
  };

  // due status from the NEXT due date (a task whose entity holds the next time instead of the last time)
  const dueNext = (date, interval, tz, now) => {
    if (!date) return null;
    const left = date.day - todayNo(tz, now);
    if (!(interval > 0)) return { ago: null, left, frac: left <= 0 ? 1 : 0, level: left < 0 ? "error" : left <= 1 ? "warning" : "" };
    return { ago: Math.max(0, interval - left), left, frac: Math.max(0, Math.min(1, 1 - left / interval)), level: left < 0 ? "error" : left <= 1 ? "warning" : "" };
  };

  // Least-squares trend of the points after the water change and the moment a limit is reached at that pace.
  // Starts at the lowest value after the change (the moment right after it), needs at least 12 hours and 4 points.
  // Returns { eta } (ms) or null when there is no trend towards a limit within 90 days.
  const limitForecast = (points, from, now, current, lo, hi) => {
    if (!Array.isArray(points) || !Number.isFinite(from) || !Number.isFinite(current)) return null;
    const after = points.filter((p) => p[0] >= from && p[0] <= now);
    if (after.length < 4) return null;
    let start = 0;
    for (let i = 1; i < after.length; i++) if (after[i][1] < after[start][1]) start = i;
    const pts = after.slice(start);
    if (pts.length < 4 || pts[pts.length - 1][0] - pts[0][0] < 12 * 3600e3) return null;
    const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
    let num = 0, den = 0;
    for (const p of pts) { num += (p[0] - mx) * (p[1] - my); den += (p[0] - mx) ** 2; }
    if (!(den > 0)) return null;
    const slope = num / den; // per ms
    let eta = null;
    if (slope > 0 && hi != null && current < hi) eta = now + (hi - current) / slope;
    else if (slope < 0 && lo != null && current > lo) eta = now + (current - lo) / -slope;
    return eta != null && eta - now <= 90 * DAY ? { eta, slope } : null;
  };

  // The forecast from your own sensor (one source for card and automations): a timestamp, or a duration until the limit
  // in days (default), hours or minutes. Returns { eta } or null (unknown, negative or more than 90 days away).
  const forecastFromEntity = (st, now, tz) => {
    if (!st || BAD.includes(String(st.state).toLowerCase())) return null;
    const a = st.attributes || {};
    let eta = null;
    if (isNum(st.state)) {
      const u = String(a.unit_of_measurement || "d").toLowerCase();
      const unit = u === "h" ? 3600e3 : u === "min" ? 60e3 : u === "s" ? 1e3 : DAY;
      if (Number(st.state) >= 0) eta = now + Number(st.state) * unit;
    } else {
      const d = readDate(st.state, tz); // a timestamp sensor or an input_datetime with the expected day
      if (d) eta = Math.max(now, d.ms);
    }
    return eta != null && eta - now <= 90 * DAY ? { eta } : null;
  };

  // The drop of a value on the day of a water change: the highest value in the 24 hours before the lowest value after
  // the start of the change day, against that lowest value. Returns { before, after, pct } or null.
  const freshDrop = (points, dayStart, now) => {
    if (!Array.isArray(points) || !Number.isFinite(dayStart)) return null;
    const after = points.filter((p) => p[0] >= dayStart && p[0] <= now);
    if (!after.length) return null;
    const low = after.reduce((a, p) => (p[1] < a[1] ? p : a));
    const before = points.filter((p) => p[0] >= dayStart - DAY && p[0] < low[0]).map((p) => p[1]);
    if (!before.length) return null;
    const high = Math.max(...before);
    if (!(high > 0) || low[1] >= high) return null;
    return { before: high, after: low[1], pct: Math.round(((high - low[1]) / high) * 100) };
  };

  // The action of a separate "done" entity (a task with done_entity): your own automation records it, or null.
  const triggerAction = (id) => {
    const d = domainOf(String(id || ""));
    if (d === "input_boolean" || d === "script") return [d, "turn_on", { entity_id: id }];
    if (d === "input_button" || d === "button") return [d, "press", { entity_id: id }];
    if (d === "automation") return ["automation", "trigger", { entity_id: id }];
    return null;
  };

  // The Home Assistant action that records "done now" on an entity, or null when the entity is read-only.
  // addDays > 0 writes that many days after now instead (the next due date of a "next due" task).
  const doneAction = (stateObj, tz, now, addDays = 0) => {
    if (!stateObj) return null;
    const id = stateObj.entity_id, d = domainOf(id), a = stateObj.attributes || {};
    if (addDays > 0) {
      if (d === "input_button" || d === "button") return null;
      now += addDays * DAY;
    }
    const p = partsIn(now, tz);
    const date = `${p.y}-${pad(p.m)}-${pad(p.d)}`, time = `${pad(p.h)}:${pad(p.mi)}:${pad(p.s)}`;
    if (d === "input_datetime") {
      if (a.has_date && a.has_time) return ["input_datetime", "set_datetime", { entity_id: id, datetime: `${date} ${time}` }];
      if (a.has_date) return ["input_datetime", "set_datetime", { entity_id: id, date }];
      return null;
    }
    if (d === "date") return ["date", "set_value", { entity_id: id, date }];
    if (d === "datetime") return ["datetime", "set_value", { entity_id: id, datetime: new Date(now).toISOString() }];
    if (d === "input_button" || d === "button") return [d, "press", { entity_id: id }];
    return null;
  };

  // one state line (STYLE.md section 6): kind "", "warning" or "error"; no icon = loading spinner
  const msg = (kind, icon, text) => `<div class="tc-msg${kind ? " " + kind : ""}" role="${kind ? "alert" : "status"}">${icon ? `<ha-icon icon="${icon}"></ha-icon>` : `<ha-spinner size="small"></ha-spinner>`}<span>${esc(text)}</span></div>`;

  // ---------------------------------------------------------------------------------------------
  // The card

  class AquariumCareCard extends HTMLElement {
    static getStubConfig(hass) {
      const states = (hass && hass.states) || {};
      const ids = Object.keys(states);
      const text = (id) => (id + " " + ((states[id].attributes || {}).friendly_name || "")).toLowerCase();
      const aq = /aquar|fish ?tank|shrimp|tank|bak|vijver|pond/;
      const pick = (filter) => ids.filter(filter).sort((a, b) => (aq.test(text(b)) ? 1 : 0) - (aq.test(text(a)) ? 1 : 0))[0];
      const cfg = {};
      const last = pick((id) => ["input_datetime", "date", "datetime"].includes(domainOf(id)) && /water.?change|wissel|wechsel|changement/.test(text(id)));
      if (last) { cfg.last_water_change = last; cfg.water_change_interval = 7; }
      const mode = pick((id) => MODE_DOMAINS.includes(domainOf(id)) && /water.?change|wissel|wechsel/.test(text(id)));
      if (mode) cfg.water_change_mode = mode;
      const attr = (id) => states[id].attributes || {};
      const temp = pick((id) => VALUE_DOMAINS.includes(domainOf(id)) && (attr(id).device_class === "temperature" || /^°[CF]$/.test(attr(id).unit_of_measurement || "")) && aq.test(text(id)));
      if (temp) cfg.temperature = temp;
      const tds = pick((id) => VALUE_DOMAINS.includes(domainOf(id)) && (/\btds\b|_tds/.test(text(id)) || /ppm/i.test(attr(id).unit_of_measurement || "") && aq.test(text(id))));
      if (tds) cfg.tds = tds;
      return cfg;
    }

    static getConfigForm() {
      // HA 2027.1: no hass lookup through the DOM; HA sets <html lang> to the user language
      const lang = langOf({ language: pageLang() });
      const t = (k) => tr(lang, k);
      const num = (min, max, step) => ({ number: { min, max, step, mode: "box" } });
      return {
        schema: [
          { name: "name", selector: { text: {} } },
          { name: "icon", selector: { icon: {} } },
          {
            type: "expandable", name: "", title: t("e_section_change"), flatten: true, expanded: true, icon: "mdi:water-sync",
            schema: [
              { name: "last_water_change", selector: { entity: { filter: { domain: DATE_DOMAINS } } } },
              { name: "water_change_interval", selector: num(1, 365, 1) },
              { name: "water_change_mode", selector: { entity: { filter: { domain: MODE_DOMAINS } } } },
            ],
          },
          {
            type: "expandable", name: "", title: t("e_section_values"), flatten: true, icon: "mdi:test-tube",
            schema: [
              { name: "temperature", selector: { entity: { filter: { domain: VALUE_DOMAINS } } } },
              { type: "grid", name: "", schema: [
                { name: "temperature_min", selector: num(-50, 200, "any") },
                { name: "temperature_max", selector: num(-50, 200, "any") },
              ] },
              { name: "tds", selector: { entity: { filter: { domain: VALUE_DOMAINS } } } },
              { type: "grid", name: "", schema: [
                { name: "tds_min", selector: num(0, 100000, "any") },
                { name: "tds_max", selector: num(0, 100000, "any") },
              ] },
              { name: "forecast_entity", selector: { entity: { filter: { domain: ["sensor", "input_datetime"] } } } },
              {
                name: "parameters",
                selector: {
                  object: {
                    multiple: true,
                    label_field: "name",
                    description_field: "entity",
                    fields: {
                      entity: { label: t("e_param_entity"), required: true, selector: { entity: { filter: { domain: VALUE_DOMAINS } } } },
                      name: { label: t("e_param_name"), selector: { text: {} } },
                      min: { label: t("e_param_min"), selector: { number: { step: "any", mode: "box" } } },
                      max: { label: t("e_param_max"), selector: { number: { step: "any", mode: "box" } } },
                      empty_text: { label: t("e_param_empty"), selector: { text: {} } },
                    },
                  },
                },
              },
            ],
          },
          {
            type: "expandable", name: "", title: t("e_section_tasks"), flatten: true, icon: "mdi:wrench-clock",
            schema: [
              {
                name: "tasks",
                selector: {
                  object: {
                    multiple: true,
                    label_field: "name",
                    description_field: "interval",
                    fields: {
                      name: { label: t("e_task_name"), required: true, selector: { text: {} } },
                      entity: { label: t("e_task_entity"), required: true, selector: { entity: { filter: { domain: DATE_DOMAINS } } } },
                      interval: { label: t("e_task_interval"), selector: { number: { min: 1, max: 730, step: 1, mode: "box" } } },
                      icon: { label: t("e_task_icon"), selector: { icon: {} } },
                      next_due: { label: t("e_task_next"), selector: { boolean: {} } },
                      done_entity: { label: t("e_task_done"), selector: { entity: { filter: { domain: ["input_boolean", "input_button", "button", "script", "automation"] } } } },
                    },
                  },
                },
              },
            ],
          },
          {
            type: "expandable", name: "", title: t("e_section_display"), flatten: true, icon: "mdi:tune-variant",
            schema: [
              { name: "show_graph", selector: { boolean: {} } },
              { name: "graph_entity", selector: { entity: { filter: { domain: VALUE_DOMAINS } } } },
              { type: "grid", name: "", schema: [
                { name: "hours_to_show", selector: num(6, 720, 1) },
                { name: "language", selector: { select: { mode: "dropdown", options: [{ value: "en", label: "English" }, { value: "nl", label: "Nederlands" }, { value: "de", label: "Deutsch" }, { value: "fr", label: "Français" }] } } },
              ] },
              { name: "show_buttons", selector: { boolean: {} } },
              { name: "celebrate", selector: { boolean: {} } },
            ],
          },
        ],
        computeLabel: (s) => {
          const key = "e_" + s.name;
          return I18N.en[key] ? t(key) : undefined;
        },
        computeHelper: (s) => {
          const key = "h_" + s.name;
          return I18N.en[key] ? t(key) : undefined;
        },
      };
    }

    setConfig(config) {
      const lang = langOf(this._hass || { language: pageLang() }, config && typeof config === "object" ? config : null);
      const err = (k, v) => new Error(tr(lang, k, v));
      if (!config || typeof config !== "object" || Array.isArray(config)) throw err("err_config");
      for (const k of ["last_water_change", "water_change_mode", "temperature", "tds", "graph_entity", "forecast_entity"]) {
        if (config[k] !== undefined && config[k] !== null && config[k] !== "" && (typeof config[k] !== "string" || !config[k].includes("."))) throw err("err_entity");
      }
      for (const k of ["parameters", "tasks"]) {
        if (config[k] !== undefined && config[k] !== null && !Array.isArray(config[k])) throw err("err_list", { key: k });
      }
      for (const k of ["water_change_interval", "temperature_min", "temperature_max", "tds_min", "tds_max", "hours_to_show"]) {
        const limit = k !== "water_change_interval" && k !== "hours_to_show";
        if (config[k] !== undefined && config[k] !== null && config[k] !== "" && !isNum(config[k]) && !(limit && isLimitEntity(config[k]))) throw err("err_number", { key: k });
      }
      this._config = { water_change_interval: 7, hours_to_show: 168, show_graph: true, show_buttons: true, celebrate: true, ...config };
      this._history = null;
      this._historyKey = null;
      this._pending = null;
      this._note = null;
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      if (this._hass) this._update();
    }

    set hass(hass) {
      const old = this._hass;
      this._hass = hass;
      if (!this._config) return;
      const changed = !old || old.locale !== hass.locale || old.themes !== hass.themes ||
        [...this._entities(), ...this._limitEntities()].some((id) => old.states[id] !== hass.states[id]);
      if (changed) this._update();
    }
    get hass() { return this._hass; }

    connectedCallback() {
      if (!this._ro && typeof ResizeObserver !== "undefined") {
        this._ro = new ResizeObserver(() => {
          const w = Math.round(this.clientWidth);
          if (w && w !== this._width) { this._width = w; this._render(); }
        });
      }
      if (this._ro) this._ro.observe(this);
      // once a minute: the duration of the water change mode and the day change
      if (!this._timer) this._timer = setInterval(() => { if (this._hass && this._config) this._render(); }, 60000);
      if (this._hass && this._config) this._update();
    }
    disconnectedCallback() {
      if (this._ro) this._ro.disconnect();
      if (this._timer) { clearInterval(this._timer); this._timer = null; }
    }

    getCardSize() {
      const c = this._config || {};
      return 3 + (c.temperature || c.tds || (c.parameters || []).length ? 2 : 0) + (this._graphEntity() && c.show_graph !== false ? 3 : 0) + (c.tasks || []).length;
    }
    getGridOptions() { return { columns: 12, min_columns: 6, rows: "auto" }; }

    // -------------------------------------------------------------------------------------------
    // Data

    _entities() {
      const c = this._config;
      return [c.last_water_change, c.water_change_mode, c.temperature, c.tds, c.graph_entity, c.forecast_entity,
        ...(c.parameters || []).map((p) => p && p.entity), ...(c.tasks || []).flatMap((x) => (x ? [x.entity, x.done_entity] : []))].filter((x) => typeof x === "string" && x);
    }
    _limitEntities() {
      const c = this._config;
      return [c.temperature_min, c.temperature_max, c.tds_min, c.tds_max, ...(c.parameters || []).flatMap((p) => (p ? [p.min, p.max] : []))]
        .filter(isLimitEntity).map((x) => x.trim());
    }
    _graphEntity() {
      const c = this._config || {};
      return c.graph_entity || c.tds || c.temperature || "";
    }

    _update() {
      const c = this._config, h = this._hass, ge = this._graphEntity();
      if (ge && c.show_graph !== false && h.states[ge]) {
        const key = `${ge}|${c.hours_to_show}`;
        if (this._historyKey !== key) {
          this._historyKey = key;
          this._history = null;
          this._fetchHistory(key, ge);
        } else if (this._history) {
          const st = h.states[ge], t = Date.parse(st.last_updated || st.last_changed);
          const last = this._history[this._history.length - 1];
          if (isNum(st.state) && Number.isFinite(t) && (!last || t > last[0])) this._history.push([t, Number(st.state)]);
          const from = Date.now() - Number(c.hours_to_show) * 3600e3;
          while (this._history.length > 2 && this._history[1][0] < from) this._history.shift();
        }
      }
      this._render();
    }

    async _fetchHistory(key, entity) {
      const c = this._config, h = this._hass;
      const end = new Date(), start = new Date(end.getTime() - Number(c.hours_to_show) * 3600e3);
      try {
        const res = await h.callWS({
          type: "history/history_during_period",
          start_time: start.toISOString(), end_time: end.toISOString(),
          entity_ids: [entity], minimal_response: true, no_attributes: true, significant_changes_only: false,
        });
        if (this._historyKey !== key) return;
        const rows = (res && res[entity]) || [];
        // "unavailable", "unknown" and empty states are gaps, not zero
        this._history = rows.map((r) => [(r.lu != null ? r.lu : Date.parse(r.last_updated || r.last_changed) / 1000) * 1000, r.s != null ? r.s : r.state])
          .filter((p) => Number.isFinite(p[0]) && isNum(p[1])).map((p) => [p[0], Number(p[1])]);
      } catch (e) {
        if (this._historyKey !== key) return;
        this._history = []; // history not available (for example a user without access): show the card without the chart
      }
      this._render();
    }

    // -------------------------------------------------------------------------------------------
    // Formatting

    _num(v, dec) {
      return new Intl.NumberFormat(numLocale(this._hass, this._config), dec == null ? { maximumFractionDigits: 2 } : { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v);
    }
    _precision(id, v) {
      const e = this._hass.entities && this._hass.entities[id];
      if (e && Number.isInteger(e.display_precision)) return e.display_precision;
      const s = String(v), i = s.indexOf(".");
      return i < 0 ? 0 : Math.min(2, s.length - i - 1);
    }
    _stateText(st, v) {
      if (!st) return "";
      const raw = String(st.state).toLowerCase();
      // offline device = "Unavailable"; no value yet = an own empty text (manual test vs. probe)
      if (raw === "unavailable") return tr(this._lang, "unavailable");
      if (BAD.includes(raw)) return (v && v.empty) || tr(this._lang, v && v.param ? "not_tested" : "no_reading");
      try { if (typeof this._hass.formatEntityState === "function") return this._hass.formatEntityState(st); } catch (e) { /* older frontend */ }
      const u = st.attributes.unit_of_measurement;
      return isNum(st.state) ? this._num(Number(st.state), this._precision(st.entity_id, st.state)) + (u ? (u === "%" ? "" : " ") + u : "") : String(st.state);
    }
    _limit(id, v) {
      const st = this._hass.states[id], u = st && st.attributes.unit_of_measurement;
      return this._num(Number(v)) + (u ? (u === "%" ? "" : " ") + u : "");
    }
    _date(ms, opts) {
      return new Intl.DateTimeFormat(langTag(this._hass, this._config) || this._lang, { timeZone: tzOf(this._hass), hour12: hour12(this._hass), ...opts }).format(new Date(ms));
    }
    _name(id, fallback) {
      const st = this._hass.states[id];
      return fallback || (st && st.attributes.friendly_name) || id;
    }

    // -------------------------------------------------------------------------------------------
    // Render

    _render() {
      const c = this._config, h = this._hass;
      if (!c || !h || !this.shadowRoot) return;
      const lang = this._lang = langOf(h, c);
      const t = (k, v) => tr(lang, k, v);
      const tz = tzOf(h), now = Date.now();
      const title = c.name === undefined || c.name === null ? t("default_title") : String(c.name);
      const missing = this._entities().filter((id) => !h.states[id]);
      const configured = c.last_water_change || c.water_change_mode || c.temperature || c.tds || (c.parameters || []).length || (c.tasks || []).length;

      let sub = "", body = "";
      if (!configured) {
        body = msg("", "mdi:cog-outline", t("not_configured"));
      } else {
        const parts = [];
        // water change mode
        const modeSt = c.water_change_mode && h.states[c.water_change_mode];
        const modeOn = modeSt && modeSt.state === "on";
        if (modeOn) {
          const since = Date.parse(modeSt.last_changed);
          const mins = Number.isFinite(since) ? Math.max(0, Math.floor((now - since) / 60000)) : null;
          const dur = mins == null ? "" : mins < 60 ? t("minutes", { n: mins }) : t("hours_minutes", { h: Math.floor(mins / 60), m: mins % 60 });
          parts.push(`<div class="mode" role="status"><ha-icon icon="mdi:water-sync"></ha-icon><div class="mode-text"><b>${esc(t("mode_on"))}</b>${mins == null ? "" : `<span>${esc(t("mode_since", { time: this._date(since, { hour: "2-digit", minute: "2-digit" }), duration: dur }))}</span>`}</div></div>`);
        }

        // water change rhythm
        let wcDue = null;
        if (c.last_water_change) {
          const st = h.states[c.last_water_change];
          const date = st ? readDate(st.state, tz) : null;
          const interval = Number(c.water_change_interval);
          wcDue = dueOf(date, interval, tz, now);
          let big, meta = "", bar = "";
          if (!st) big = "";
          else if (!wcDue) big = `<span class="big-unit">${esc(t("no_date"))}</span>`;
          else {
            if (wcDue.ago === 0) big = esc(t("today"));
            else if (wcDue.ago === 1) big = esc(t("yesterday"));
            else {
              // the number large, the words around it ("{n} days ago", "vor {n} Tagen") small
              const [pre, post] = t("days_ago").split("{n}");
              big = `${pre.trim() ? `<span class="big-unit">${esc(pre.trim())}</span> ` : ""}${esc(this._num(wcDue.ago, 0))}${post && post.trim() ? ` <span class="big-unit">${esc(post.trim())}</span>` : ""}`;
            }
            if (wcDue.left != null) {
              const next = date.ms + interval * DAY;
              const dueText = wcDue.left < 0 ? (wcDue.left === -1 ? t("overdue_one") : t("overdue", { n: -wcDue.left })) : wcDue.left === 0 ? t("due_today") : wcDue.left === 1 ? t("due_in_one") : t("due_in", { n: wcDue.left });
              meta = `<span class="due ${wcDue.level}">${esc(dueText)}</span><span>${esc(wcDue.left < 0 ? t("overdue_since", { date: this._date(next, { weekday: "long", day: "numeric", month: "long" }) }) : t("next_on", { date: this._date(next, { weekday: "long", day: "numeric", month: "short" }) }))}</span><span>${esc(t("every", { n: this._num(interval, 0) }))}</span>`;
              bar = `<div class="bar ${wcDue.level}" role="progressbar" aria-valuemin="0" aria-valuemax="${interval}" aria-valuenow="${Math.min(wcDue.ago, interval)}"><i style="width:${(wcDue.frac * 100).toFixed(1)}%"></i></div>`;
            }
          }
          // a small celebration on the day of the water change: rising bubbles and how much the TDS dropped
          let fresh = "";
          if (wcDue && wcDue.ago === 0 && c.celebrate !== false) {
            let drop = null;
            if (c.tds && this._history && this._graphEntity() === c.tds) drop = freshDrop(this._history, date.dateOnly ? date.ms - 12 * 3600e3 : date.ms - 3 * 3600e3, now);
            const line = drop ? t("fresh_drop", { from: this._limit(c.tds, roundish(drop.before)), to: this._limit(c.tds, roundish(drop.after)), pct: "−" + this._num(drop.pct, 0) + " %" }) : t("fresh_plain");
            fresh = `<div class="fresh" role="status"><div class="bubbles" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div><ha-icon icon="mdi:fish"></ha-icon><div class="fresh-text"><b>${esc(t("fresh_title"))}</b><span>${esc(line)}</span></div></div>`;
          }
          if (st) {
            parts.push(`<div class="wc"><div class="wc-label">${esc(t("last_change"))}</div><button class="big" data-more="${esc(c.last_water_change)}">${big}</button>${bar}${meta ? `<div class="wc-meta">${meta}</div>` : ""}${fresh}</div>`);
          }
          if (wcDue && wcDue.left != null) sub = wcDue.left < 0 ? t("sub_overdue") : wcDue.left === 0 ? t("sub_due_today") : wcDue.left === 1 ? t("sub_due_in_one") : t("sub_due_in", { n: wcDue.left });
        }

        // water values
        const vals = [];
        const lim = (v) => limitOf(h, v);
        if (c.temperature) vals.push({ entity: c.temperature, name: t("temperature"), min: lim(c.temperature_min), max: lim(c.temperature_max), icon: "mdi:thermometer-water" });
        if (c.tds) vals.push({ entity: c.tds, name: t("tds"), min: lim(c.tds_min), max: lim(c.tds_max), icon: "mdi:water-opacity", tds: true });
        for (const p of c.parameters || []) if (p && p.entity) vals.push({ entity: p.entity, name: p.name, min: lim(p.min), max: lim(p.max), icon: p.icon, param: true, empty: p.empty_text });
        let attention = 0;
        const tiles = vals.filter((v) => h.states[v.entity]).map((v) => {
          const st = h.states[v.entity], x = Number(st.state), ok = isNum(st.state);
          const lo = isNum(v.min) ? Number(v.min) : null, hi = isNum(v.max) ? Number(v.max) : null;
          let status = "", statusText = "";
          if (ok && lo != null && x < lo) { status = "warning"; statusText = t("too_low"); }
          else if (ok && hi != null && x > hi) { status = "error"; statusText = t("too_high"); }
          else if (ok && (lo != null || hi != null)) { status = "ok"; statusText = t("in_range"); }
          if (status === "warning" || status === "error") attention++;
          const range = lo != null && hi != null ? t("range", { min: this._limit(v.entity, lo), max: this._limit(v.entity, hi) }) : lo != null ? t("min_only", { min: this._limit(v.entity, lo) }) : hi != null ? t("max_only", { max: this._limit(v.entity, hi) }) : "";
          let extra = "";
          if (v.tds && ok && this._history && this._graphEntity() === v.entity && wcDue && c.last_water_change) {
            const d = readDate(h.states[c.last_water_change]?.state, tz);
            // lowest value since the start of the water change day = the value right after the change
            const from = d && d.dateOnly ? d.ms - 12 * 3600e3 : d && d.ms;
            const after = this._history.filter((p) => p[0] >= from).map((p) => p[1]);
            if (after.length >= 2) {
              const delta = x - Math.min(...after);
              extra = `<div class="tile-extra">${esc(t("since_change", { delta: (delta >= 0 ? "+" : "−") + this._limit(v.entity, Math.abs(Math.round(delta * 10) / 10)) }))}</div>`;
            }
          }
          // at the current pace, when is the limit reached (and is that before the next water change)?
          if (v.tds && ok && c.forecast !== false) {
            let fc = null;
            if (c.forecast_entity) fc = forecastFromEntity(h.states[c.forecast_entity], now, tz);
            else if (this._history && this._graphEntity() === v.entity && c.last_water_change) {
              const d = readDate(h.states[c.last_water_change]?.state, tz);
              if (d) fc = limitForecast(this._history, d.dateOnly ? d.ms - 12 * 3600e3 : d.ms, now, x, lo, hi);
            }
            if (fc) {
              const etaDay = readDate(new Date(fc.eta).toISOString(), tz).day, today = todayNo(tz, now);
              const nextDay = wcDue && wcDue.left != null ? today + wcDue.left : null;
              const early = nextDay != null && etaDay < nextDay;
              const text = etaDay <= today ? t("forecast_today") : t("forecast_on", { date: this._date(fc.eta, { weekday: "long", day: "numeric", month: "long" }) });
              extra += `<div class="tile-extra forecast${early ? " warning" : ""}"><ha-icon icon="mdi:chart-timeline-variant"></ha-icon><span>${esc(text)}${early ? ` (${esc(t("forecast_before"))})` : ""}</span></div>`;
            }
          }
          return `<button class="tile" data-more="${esc(v.entity)}"><div class="tile-label">${v.icon ? `<ha-icon icon="${esc(v.icon)}"></ha-icon>` : ""}<span>${esc(this._name(v.entity, v.name))}</span></div>`
            + `<div class="tile-value">${esc(this._stateText(st, v))}</div>`
            + (range || statusText ? `<div class="tile-range">${statusText ? `<span class="st ${status}"><i></i>${esc(statusText)}</span>` : ""}${range ? `<span>${esc(range)}</span>` : ""}</div>` : "")
            + `${extra}</button>`;
        });
        if (tiles.length) parts.push(`<div class="tiles">${tiles.join("")}</div>`);
        if (!sub && vals.length) sub = attention ? t("sub_attention", { n: attention }) : t("sub_ok");
        else if (sub && attention) sub += " · " + t("sub_attention", { n: attention });

        // chart
        const ge = this._graphEntity();
        if (ge && c.show_graph !== false && h.states[ge]) {
          if (this._history === null) parts.push(msg("", "", "…"));
          else if (this._history.length >= 2) parts.push(this._chart(ge, vals, tz));
        }

        // tasks
        // keep the index into c.tasks: _done() looks the task up there, also when an earlier task is missing
        const tasks = (c.tasks || []).map((task, index) => ({ task, index })).filter(({ task: x }) => x && x.entity && h.states[x.entity]);
        if (tasks.length) {
          const rows = tasks.map(({ task, index: i }) => {
            const st = h.states[task.entity], date = readDate(st.state, tz), interval = Number(task.interval);
            const next = task.next_due === true;
            const due = next ? dueNext(date, interval, tz, now) : dueOf(date, interval, tz, now);
            const agoText = !due ? t("task_never") : due.ago == null ? "" : due.ago === 0 ? t("today") : due.ago === 1 ? t("day_ago") : t("days_ago", { n: this._num(due.ago, 0) });
            const subParts = agoText ? [agoText] : [];
            if (interval > 0) subParts.push(t("every", { n: this._num(interval, 0) }));
            const right = due && due.left != null ? `<span class="due ${due.level}">${esc(due.left < 0 ? (due.left === -1 ? t("overdue_one") : t("overdue", { n: -due.left })) : due.left === 0 ? t("due_today") : due.left === 1 ? t("due_in_one") : t("due_in", { n: due.left }))}</span>` : "";
            const canDone = task.done_entity ? !!(h.states[task.done_entity] && triggerAction(task.done_entity)) : !(next && !(interval > 0)) && !!doneAction(st, tz, now, next ? interval : 0);
            const act = c.show_buttons !== false && canDone ? `<button class="tc-btn" data-done="task:${i}" aria-label="${esc(t("done") + ": " + (task.name || ""))}">${esc(this._pending === "task:" + i ? t("confirm") : this._note === "task:" + i ? t("saved") : t("done"))}</button>` : "";
            return `<div class="task"><ha-icon class="task-icon" icon="${esc(task.icon || "mdi:wrench-outline")}"></ha-icon><button class="task-main" data-more="${esc(task.entity)}"><span class="task-name">${esc(task.name || this._name(task.entity))}</span><span class="task-sub">${esc(subParts.join(" · "))}</span></button>${right}${act}`
              + (due && due.left != null ? `<div class="bar thin ${due.level}"><i style="width:${(due.frac * 100).toFixed(1)}%"></i></div>` : "") + `</div>`;
          });
          parts.push(`<div class="tasks"><div class="tasks-head">${esc(t("tasks"))}</div>${rows.join("")}</div>`);
        }

        // buttons
        if (c.show_buttons !== false) {
          const btns = [];
          if (modeSt && ["on", "off"].includes(modeSt.state)) {
            btns.push(`<button class="tc-btn" data-mode="${modeOn ? "off" : "on"}" aria-pressed="${modeOn ? "true" : "false"}"><ha-icon icon="${modeOn ? "mdi:water-check" : "mdi:water-sync"}"></ha-icon>${esc(t(modeOn ? "mode_end" : "mode_start"))}</button>`);
          }
          const wcSt = c.last_water_change && h.states[c.last_water_change];
          if (wcSt && doneAction(wcSt, tz, now)) {
            btns.push(`<button class="tc-btn" data-done="wc"><ha-icon icon="mdi:check"></ha-icon>${esc(this._pending === "wc" ? t("confirm") : this._note === "wc" ? t("saved") : t("mark_done"))}</button>`);
          }
          if (btns.length) parts.push(`<div class="tc-btns">${btns.join("")}</div>`);
        }
        if (this._error) parts.push(msg("error", "mdi:alert-circle-outline", t("action_failed", { error: this._error })));
        body = missing.map((id) => msg("warning", "mdi:alert-circle-outline", t("not_found", { entity: id }))).join("") + parts.join("");
      }

      const head = title === "" ? "" : `<div class="tc-head"><ha-icon class="tc-icon" icon="${esc(c.icon || "mdi:fishbowl-outline")}"></ha-icon><div class="tc-titles"><div class="tc-title">${esc(title)}</div>${sub ? `<div class="tc-sub">${esc(sub)}</div>` : ""}</div></div>`;
      this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card>${head}${body}</ha-card>`;
      this._bind();
    }

    _chart(entity, vals, tz) {
      const c = this._config, h = this._hass, t = (k, v) => tr(this._lang, k, v);
      const pts = this._history;
      const W = Math.max(240, Math.min(1200, (this._width || 400) - 32)), H = 120, L = 36, R = 6, T = 8, B = 20;
      const now = Date.now(), from = now - Number(c.hours_to_show) * 3600e3;
      const v = vals.find((x) => x.entity === entity) || {};
      const lim = [v.min, v.max].filter(isNum).map(Number);
      let lo = Math.min(...pts.map((p) => p[1])), hi = Math.max(...pts.map((p) => p[1]));
      for (const l of lim) { if (l > hi && l - hi < (hi - lo || 1) * 0.6) hi = l; if (l < lo && lo - l < (hi - lo || 1) * 0.6) lo = l; }
      if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
      const padY = (hi - lo) * 0.1; lo -= padY; hi += padY;
      const X = (ms) => L + ((ms - from) / (now - from)) * (W - L - R);
      const Y = (y) => T + (1 - (y - lo) / (hi - lo)) * (H - T - B);
      const dec = hi - lo < 3 ? 1 : 0;
      let grid = "";
      for (let i = 0; i <= 2; i++) {
        const y = lo + ((hi - lo) * i) / 2;
        grid += `<line class="tc-grid" x1="${L}" x2="${W - R}" y1="${Y(y).toFixed(1)}" y2="${Y(y).toFixed(1)}"/><text x="${L - 4}" y="${(Y(y) + 4).toFixed(1)}" text-anchor="end">${esc(this._num(y, dec))}</text>`;
      }
      // day ticks
      const days = Number(c.hours_to_show) > 48;
      const step = days ? DAY : 6 * 3600e3;
      const p0 = partsIn(from, tz);
      let tick = Date.parse(`${p0.y}-${pad(p0.m)}-${pad(p0.d)}T00:00:00`);
      let ticks = "";
      // weekdays are written in full; when the chart is too narrow for full names, the date is shown instead (no abbreviated weekdays)
      const perDay = days ? (W - L - R) / Math.max(1, (now - from) / DAY) : 0;
      const tickFmt = days ? (perDay >= 64 ? { weekday: "long" } : { day: "numeric", month: "short" }) : { hour: "2-digit", minute: "2-digit" };
      for (let n = 0; tick < now && n < 60; tick += step, n++) {
        if (tick < from) continue;
        const x = X(tick);
        if (x < L + 12 || x > W - R - 12) continue;
        ticks += `<text x="${x.toFixed(1)}" y="${H - 4}" text-anchor="middle">${esc(this._date(tick, tickFmt))}</text>`;
      }
      let limits = "";
      for (const l of lim) if (l >= lo && l <= hi) limits += `<line class="limit" x1="${L}" x2="${W - R}" y1="${Y(l).toFixed(1)}" y2="${Y(l).toFixed(1)}"/>`;
      let change = "";
      const wcSt = c.last_water_change && h.states[c.last_water_change];
      const wcDate = wcSt ? readDate(wcSt.state, tz) : null;
      if (wcDate && wcDate.ms >= from && wcDate.ms <= now) {
        const x = X(wcDate.ms); // a date without time is drawn at noon
        change = `<line class="tc-mark" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${T}" y2="${H - B}"/>`;
      }
      const d = pts.filter((p) => p[0] >= from - 3600e3).map((p, i) => `${i ? "L" : "M"}${Math.max(L, X(p[0])).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("") + `L${X(now).toFixed(1)},${Y(pts[pts.length - 1][1]).toFixed(1)}`;
      this._geo = { X, Y, L, R, W, H, from, now, pts };
      const name = this._name(entity, v.name);
      const legend = `<div class="tc-legend"><span><i class="line"></i>${esc(name)}</span>${limits ? `<span><i class="line dash limit-sw"></i>${esc(t("legend_limit"))}</span>` : ""}${change ? `<span><i class="line dash mark-sw"></i>${esc(t("legend_change"))}</span>` : ""}</div>`;
      return `<div class="tc-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("chart_label", { name, hours: c.hours_to_show }))}">${grid}${ticks}${limits}${change}<path class="tc-line" d="${d}"/><line class="tc-cursor" y1="${T}" y2="${H - B}" style="display:none"/><circle class="dot" r="4" style="display:none"/><rect class="hit" x="${L}" y="0" width="${W - L - R}" height="${H}"/></svg><div class="tc-tip tip" style="display:none"></div></div>${legend}`;
    }

    // -------------------------------------------------------------------------------------------
    // Interaction

    _bind() {
      const root = this.shadowRoot;
      root.querySelectorAll("[data-more]").forEach((el) => el.addEventListener("click", () => {
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: el.dataset.more }, bubbles: true, composed: true }));
      }));
      root.querySelectorAll("[data-mode]").forEach((el) => el.addEventListener("click", () => {
        this._call("homeassistant", el.dataset.mode === "on" ? "turn_on" : "turn_off", { entity_id: this._config.water_change_mode });
      }));
      root.querySelectorAll("[data-done]").forEach((el) => el.addEventListener("click", () => this._done(el.dataset.done)));
      const hit = root.querySelector(".hit");
      if (hit) {
        const move = (ev) => this._hover(ev);
        hit.addEventListener("pointermove", move);
        hit.addEventListener("pointerdown", move);
        hit.addEventListener("pointerleave", () => this._hover(null));
      }
    }

    // "Done" needs a second tap within 4 seconds, so a stray tap does not reset a date
    _done(key) {
      if (this._pending !== key) {
        this._pending = key;
        clearTimeout(this._pendingTimer);
        this._pendingTimer = setTimeout(() => { this._pending = null; this._render(); }, 4000);
        this._render();
        return;
      }
      this._pending = null;
      clearTimeout(this._pendingTimer);
      const c = this._config, tz = tzOf(this._hass);
      const task = key === "wc" ? null : (c.tasks || [])[Number(key.split(":")[1])] || {};
      const id = task ? task.entity : c.last_water_change;
      const add = task && task.next_due === true ? Number(task.interval) || 0 : 0;
      if (task && !task.done_entity && task.next_due === true && !(add > 0)) return;
      const action = task && task.done_entity ? triggerAction(task.done_entity) : doneAction(this._hass.states[id], tz, Date.now(), add);
      if (!action) return;
      this._call(action[0], action[1], action[2]).then((ok) => {
        if (!ok) return;
        this._note = key;
        setTimeout(() => { if (this._note === key) { this._note = null; this._render(); } }, 2500);
        this._render();
      });
    }

    async _call(domain, service, data) {
      try {
        this._error = null;
        await this._hass.callService(domain, service, data);
        return true;
      } catch (e) {
        this._error = (e && (e.message || e.code)) || String(e);
        this._render();
        return false;
      }
    }

    _hover(ev) {
      const g = this._geo, root = this.shadowRoot;
      const cur = root.querySelector(".tc-cursor"), dot = root.querySelector(".dot"), tip = root.querySelector(".tip"), svg = root.querySelector(".tc-chart svg");
      if (!g || !cur || !svg) return;
      if (!ev) { cur.style.display = dot.style.display = tip.style.display = "none"; return; }
      const box = svg.getBoundingClientRect();
      const x = ((ev.clientX - box.left) / box.width) * g.W;
      const ms = g.from + ((x - g.L) / (g.W - g.L - g.R)) * (g.now - g.from);
      let best = null;
      for (const p of g.pts) if (!best || Math.abs(p[0] - ms) < Math.abs(best[0] - ms)) best = p;
      if (!best) return;
      const px = Math.max(g.L, g.X(best[0])), py = g.Y(best[1]);
      cur.setAttribute("x1", px); cur.setAttribute("x2", px); cur.style.display = "";
      dot.setAttribute("cx", px); dot.setAttribute("cy", py); dot.style.display = "";
      const ge = this._graphEntity();
      tip.textContent = `${this._date(best[0], { weekday: "long", hour: "2-digit", minute: "2-digit" })} · ${this._limit(ge, Math.round(best[1] * 100) / 100)}`;
      tip.style.display = "";
      const left = (px / g.W) * box.width;
      tip.style.left = `${Math.max(0, Math.min(box.width - tip.offsetWidth, left - tip.offsetWidth / 2))}px`;
    }
  }

  const CSS = `
    :host { --tc-accent: var(--aquarium-care-accent-color, light-dark(#2F6F7F, #8CC3CE)); display: block; }
    /* tc-style 1: shared card style, see STYLE.md (keep identical in every card) */
    ha-card { box-sizing: border-box; height: 100%; overflow: hidden; padding: var(--ha-space-4, 16px); display: flex; flex-direction: column; gap: var(--ha-space-3, 12px); }
    .tc-head { display: flex; align-items: center; gap: var(--ha-space-3, 12px); min-width: 0; flex-wrap: wrap; }
    .tc-icon { flex: none; width: 36px; height: 36px; border-radius: var(--ha-border-radius-pill, 9999px); display: inline-flex; align-items: center; justify-content: center; color: var(--tc-accent); background: color-mix(in srgb, var(--tc-accent) 20%, transparent); --mdc-icon-size: 24px; }
    .tc-titles { flex: 1 1 160px; min-width: 0; display: flex; flex-direction: column; }
    .tc-title { font-size: var(--ha-font-size-l, 16px); font-weight: var(--ha-font-weight-medium, 500); line-height: var(--ha-line-height-condensed, 1.2); color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tc-sub { font-size: var(--ha-font-size-s, 12px); line-height: var(--ha-line-height-condensed, 1.2); color: var(--secondary-text-color); margin-top: 2px; overflow-wrap: anywhere; }
    .tc-aside { display: flex; align-items: center; gap: var(--ha-space-2, 8px); flex-wrap: wrap; margin-left: auto; }
    .tc-msg { display: flex; align-items: center; gap: var(--ha-space-2, 8px); padding: var(--ha-space-2, 8px) 0; font-size: var(--ha-font-size-m, 14px); line-height: var(--ha-line-height-normal, 1.6); color: var(--secondary-text-color); }
    .tc-msg > ha-icon { flex: none; --mdc-icon-size: 24px; color: var(--secondary-text-color); }
    .tc-msg.warning > ha-icon { color: var(--warning-color, #ffa600); }
    .tc-msg.error > ha-icon { color: var(--error-color, #db4437); }
    .tc-msg > ha-spinner { flex: none; --ha-spinner-indicator-color: var(--tc-accent); }
    .tc-btns { display: flex; flex-wrap: wrap; gap: 6px; }
    .tc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 32px; min-width: 32px; box-sizing: border-box; padding: 0 12px; border-radius: var(--ha-border-radius-pill, 9999px); border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); font: inherit; font-size: var(--ha-font-size-s, 12px); cursor: pointer; }
    .tc-btn[aria-pressed="true"], .tc-btn[aria-selected="true"] { background: color-mix(in srgb, var(--tc-accent) 20%, transparent); border-color: color-mix(in srgb, var(--tc-accent) 60%, transparent); }
    .tc-btn > ha-icon { --mdc-icon-size: 18px; pointer-events: none; }
    :is(button, a, input, [tabindex]):focus-visible { outline: 2px solid var(--tc-accent); outline-offset: 2px; }
    .tc-chart { position: relative; }
    .tc-chart svg { display: block; width: 100%; height: auto; overflow: visible; }
    .tc-chart svg text { font-family: inherit; font-size: 11px; fill: var(--secondary-text-color); }
    .tc-grid { stroke: var(--divider-color); stroke-width: 1; }
    .tc-mark { stroke: var(--secondary-text-color); stroke-width: 1; stroke-dasharray: 4 3; }
    .tc-line { fill: none; stroke: var(--tc-accent); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
    .tc-line.forecast { stroke-dasharray: 6 4; }
    .tc-cursor { stroke: var(--secondary-text-color); stroke-width: 1; }
    .tc-tip { font-size: var(--ha-font-size-s, 12px); padding: 4px 8px; border-radius: var(--ha-border-radius-md, 8px); background: var(--card-background-color, #fff); color: var(--primary-text-color); border: 1px solid var(--divider-color); white-space: nowrap; pointer-events: none; }
    .tc-legend { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
    .tc-legend i { display: inline-block; width: 16px; height: 8px; border-radius: 2px; margin-right: 6px; vertical-align: middle; background: var(--tc-accent); }
    .tc-legend i.line { height: 0; border-radius: 0; background: none; border-top: 2px solid var(--tc-accent); }
    .tc-legend i.dash { border-top-style: dashed; }
    .tc-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 4px var(--ha-space-2, 8px); font-size: var(--ha-font-size-xs, 10px); line-height: 1.4; color: var(--secondary-text-color); }
    .tc-foot a, .tc-foot button { color: inherit; font: inherit; text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 50%, transparent); background: none; border: 0; padding: 0; cursor: pointer; }
    /* tc-style 1 end */
    :where(button.big, button.tile, button.task-main) { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; text-align: left; cursor: pointer; }
    .mode { display: flex; align-items: center; gap: var(--ha-space-3, 12px); padding: var(--ha-space-2, 8px) var(--ha-space-3, 12px); border-radius: var(--ha-border-radius-lg, 12px);
      background: color-mix(in srgb, var(--warning-color, #ffa600) 14%, transparent); color: var(--primary-text-color); font-size: var(--ha-font-size-m, 14px); }
    .mode > ha-icon { flex: none; color: var(--warning-color, #ffa600); --mdc-icon-size: 24px; }
    .mode-text { display: flex; flex-direction: column; line-height: 1.3; }
    .mode-text b { font-weight: var(--ha-font-weight-medium, 500); }
    .mode-text span { font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
    .wc { display: flex; flex-direction: column; gap: 6px; }
    .wc-label, .tasks-head { font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
    .big { font-size: var(--ha-font-size-3xl, 28px); font-weight: var(--ha-font-weight-medium, 500); line-height: 1.1; font-variant-numeric: tabular-nums; color: var(--primary-text-color); }
    .big-unit { font-size: var(--ha-font-size-m, 14px); font-weight: normal; color: var(--secondary-text-color); }
    .bar { position: relative; height: 6px; border-radius: 3px; background: var(--divider-color); overflow: hidden; }
    .bar.thin { height: 3px; border-radius: 2px; grid-column: 1 / -1; }
    .bar i { position: absolute; inset: 0 auto 0 0; border-radius: inherit; background: var(--tc-accent); }
    .bar.warning i { background: var(--warning-color, #ffa600); }
    .bar.error i { background: var(--error-color, #db4437); }
    .wc-meta { display: flex; flex-wrap: wrap; gap: 2px 12px; font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
    .due { font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); white-space: nowrap; }
    .due.warning { color: var(--warning-color, #ffa600); font-weight: var(--ha-font-weight-medium, 500); }
    .due.error { color: var(--error-color, #db4437); font-weight: var(--ha-font-weight-medium, 500); }
    .tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: var(--ha-space-2, 8px); }
    .tile { display: flex; flex-direction: column; gap: 2px; padding: var(--ha-space-2, 8px) var(--ha-space-3, 12px); border-radius: var(--ha-border-radius-lg, 12px);
      background: color-mix(in srgb, var(--primary-text-color) 4%, transparent); min-width: 0; }
    .tile-label { display: flex; align-items: center; gap: 4px; font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); min-width: 0; }
    .tile-label span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tile-label ha-icon { --mdc-icon-size: 16px; color: var(--tc-accent); flex: none; }
    .tile-value { font-size: var(--ha-font-size-l, 16px); font-weight: var(--ha-font-weight-medium, 500); font-variant-numeric: tabular-nums; color: var(--primary-text-color); }
    .tile-range, .tile-extra { display: flex; flex-wrap: wrap; gap: 0 8px; font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
    .tile-extra.forecast { flex-wrap: nowrap; align-items: flex-start; gap: var(--ha-space-1, 4px); margin-top: 2px; }
    .tile-extra.forecast ha-icon { flex: none; --mdc-icon-size: 14px; margin-top: 1px; }
    .tile-extra.forecast.warning { color: var(--warning-color, #ffa600); font-weight: var(--ha-font-weight-medium, 500); }
    .fresh { position: relative; overflow: hidden; display: flex; align-items: center; gap: var(--ha-space-2, 8px); margin-top: var(--ha-space-1, 4px); padding: var(--ha-space-2, 8px) var(--ha-space-3, 12px); border-radius: var(--ha-border-radius-lg, 12px); background: color-mix(in srgb, var(--tc-accent) 12%, transparent); }
    .fresh > ha-icon { color: var(--tc-accent); animation: swim 3.2s ease-in-out infinite; }
    .fresh-text { display: flex; flex-direction: column; font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); position: relative; }
    .fresh-text b { font-size: var(--ha-font-size-m, 14px); color: var(--primary-text-color); font-weight: var(--ha-font-weight-medium, 500); }
    .bubbles { position: absolute; inset: 0; pointer-events: none; }
    .bubbles i { position: absolute; bottom: -10px; width: 6px; height: 6px; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--tc-accent) 60%, transparent); animation: rise 4s ease-in infinite; opacity: 0; }
    .bubbles i:nth-child(1) { left: 12%; animation-delay: 0s; }
    .bubbles i:nth-child(2) { left: 30%; width: 4px; height: 4px; animation-delay: 1.1s; }
    .bubbles i:nth-child(3) { left: 48%; width: 8px; height: 8px; animation-delay: 2.2s; }
    .bubbles i:nth-child(4) { left: 66%; animation-delay: .6s; }
    .bubbles i:nth-child(5) { left: 80%; width: 5px; height: 5px; animation-delay: 1.7s; }
    .bubbles i:nth-child(6) { left: 92%; width: 4px; height: 4px; animation-delay: 2.9s; }
    @keyframes rise { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .9; } 100% { transform: translateY(-70px); opacity: 0; } }
    @keyframes swim { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(4px) rotate(-6deg); } }
    @media (prefers-reduced-motion: reduce) { .bubbles { display: none; } .fresh > ha-icon { animation: none; } }
    .st { display: inline-flex; align-items: center; gap: 4px; }
    .st i { width: 8px; height: 8px; border-radius: 50%; background: var(--divider-color); }
    .st.ok i { background: var(--success-color, #43a047); }
    .st.warning { color: var(--warning-color, #ffa600); } .st.warning i { background: var(--warning-color, #ffa600); }
    .st.error { color: var(--error-color, #db4437); } .st.error i { background: var(--error-color, #db4437); }
    .tasks { display: flex; flex-direction: column; gap: var(--ha-space-2, 8px); }
    .task { display: grid; grid-template-columns: auto 1fr auto auto; align-items: center; gap: 4px var(--ha-space-3, 12px); }
    .task-icon { --mdc-icon-size: 20px; color: var(--tc-accent); }
    .task-main { display: flex; flex-direction: column; min-width: 0; }
    .task-name { font-size: var(--ha-font-size-m, 14px); color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .task-sub { font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
    .task > .due:empty { display: none; }
    .limit { stroke: var(--warning-color, #ffa600); stroke-width: 1; stroke-dasharray: 3 3; }
    .tc-legend i.limit-sw { border-top-color: var(--warning-color, #ffa600); }
    .tc-legend i.mark-sw { border-top: 1px dashed var(--secondary-text-color); }
    .dot { fill: var(--tc-accent); stroke: var(--card-background-color, #fff); stroke-width: 2; }
    .hit { fill: transparent; cursor: crosshair; touch-action: pan-y; }
    .tip { position: absolute; top: 0; }
  `;

  if (!customElements.get(TAG)) customElements.define(TAG, AquariumCareCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === TAG)) {
    const pickerLang = langOf({ language: pageLang() });
    window.customCards.push({
      type: TAG,
      name: tr(pickerLang, "card_name"),
      description: tr(pickerLang, "card_description"),
      preview: true,
      documentationURL: "https://github.com/the-cyberspace/aquarium-care-card",
    });
  }
  // for the tests: pure helpers, not used by Home Assistant
  if (typeof globalThis !== "undefined" && globalThis.__ACC_TEST__) globalThis.__ACC_TEST__.helpers = { readDate, dueOf, dueNext, limitForecast, forecastFromEntity, freshDrop, doneAction, triggerAction, todayNo, I18N };
  console.info(`%c AQUARIUM-CARE-CARD %c ${ACC_VERSION} `, "color:#fff;background:#2F6F7F;font-weight:600", "color:#2F6F7F;background:#fff");
})();
