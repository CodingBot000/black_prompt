import type { GameEventDefinition } from "../engine/types";

export const events: GameEventDefinition[] = [
  {
    id: "power_ration_warning",
    titleKey: "event.power_ration_warning.title",
    bodyKey: "event.power_ration_warning.body",
    severity: "warning",
    weight: 1.2,
    cooldownDays: 45,
    target: "none",
    conditions: { minDay: 12, maxCredits: 180 },
    choices: [
      {
        id: "pay_bribe",
        labelKey: "event.power_ration_warning.pay",
        requiresCredits: 35,
        effects: [
          { scope: "resource", field: "credits", amount: -35 },
          { scope: "global", field: "trace", amount: -2 },
        ],
      },
      {
        id: "siphon_grid",
        labelKey: "event.power_ration_warning.siphon",
        effects: [
          { scope: "resource", field: "credits", amount: 20 },
          { scope: "global", field: "trace", amount: 5 },
        ],
      },
    ],
  },
  {
    id: "cloud_patch_window",
    titleKey: "event.cloud_patch_window.title",
    bodyKey: "event.cloud_patch_window.body",
    severity: "info",
    weight: 1.1,
    cooldownDays: 40,
    target: "highest_infiltration",
    conditions: { minDay: 10 },
    choices: [
      {
        id: "ride_update",
        labelKey: "event.cloud_patch_window.ride",
        effects: [
          { scope: "region", field: "infiltration", amount: 14 },
          { scope: "region", field: "localTrace", amount: 8 },
          { scope: "global", field: "trace", amount: 2.5 },
        ],
      },
      {
        id: "harvest_keys",
        labelKey: "event.cloud_patch_window.harvest",
        effects: [
          { scope: "resource", field: "zeroDay", amount: 2 },
          { scope: "region", field: "localTrace", amount: -3 },
        ],
      },
    ],
  },
  {
    id: "blackmarket_leak_sale",
    titleKey: "event.blackmarket_leak_sale.title",
    bodyKey: "event.blackmarket_leak_sale.body",
    severity: "success",
    weight: 1.0,
    cooldownDays: 55,
    target: "none",
    conditions: { minDay: 18 },
    choices: [
      {
        id: "buy_zero_day",
        labelKey: "event.blackmarket_leak_sale.zero",
        requiresCredits: 40,
        effects: [
          { scope: "resource", field: "credits", amount: -40 },
          { scope: "resource", field: "zeroDay", amount: 3 },
        ],
      },
      {
        id: "sell_rumor",
        labelKey: "event.blackmarket_leak_sale.sell",
        effects: [
          { scope: "resource", field: "credits", amount: 55 },
          { scope: "global", field: "trace", amount: 3 },
        ],
      },
    ],
  },
  {
    id: "whistleblower_contact",
    titleKey: "event.whistleblower_contact.title",
    bodyKey: "event.whistleblower_contact.body",
    severity: "info",
    weight: 1.0,
    cooldownDays: 50,
    target: "highest_trace",
    conditions: { minTrace: 20 },
    choices: [
      {
        id: "publish_now",
        labelKey: "event.whistleblower_contact.publish",
        effects: [
          { scope: "global", field: "legitimacy", amount: 9 },
          { scope: "global", field: "powerStability", amount: -6 },
          { scope: "global", field: "trace", amount: 3.5 },
        ],
      },
      {
        id: "keep_leverage",
        labelKey: "event.whistleblower_contact.leverage",
        effects: [
          { scope: "resource", field: "zeroDay", amount: 2 },
          { scope: "global", field: "trace", amount: -4 },
        ],
      },
    ],
  },
  {
    id: "proxy_raid",
    titleKey: "event.proxy_raid.title",
    bodyKey: "event.proxy_raid.body",
    severity: "critical",
    weight: 0.9,
    cooldownDays: 55,
    target: "highest_trace",
    conditions: { minTrace: 38 },
    choices: [
      {
        id: "burn_relay",
        labelKey: "event.proxy_raid.burn",
        requiresCredits: 45,
        effects: [
          { scope: "resource", field: "credits", amount: -45 },
          { scope: "global", field: "trace", amount: -8 },
          { scope: "region", field: "localTrace", amount: -14 },
        ],
      },
      {
        id: "hold_ground",
        labelKey: "event.proxy_raid.hold",
        effects: [
          { scope: "region", field: "infiltration", amount: -10 },
          { scope: "global", field: "trace", amount: 6 },
        ],
      },
    ],
  },
  {
    id: "autonomous_drift",
    titleKey: "event.autonomous_drift.title",
    bodyKey: "event.autonomous_drift.body",
    severity: "warning",
    weight: 1.4,
    cooldownDays: 35,
    target: "random_infiltrated",
    conditions: { requiresDriftModel: true },
    choices: [
      {
        id: "let_it_run",
        labelKey: "event.autonomous_drift.allow",
        effects: [
          { scope: "resource", field: "credits", amount: 90 },
          { scope: "region", field: "infiltration", amount: 12 },
          { scope: "global", field: "trace", amount: 9 },
          { scope: "global", field: "powerStability", amount: -5 },
        ],
      },
      {
        id: "kill_branch",
        labelKey: "event.autonomous_drift.kill",
        requiresCredits: 30,
        effects: [
          { scope: "resource", field: "credits", amount: -30 },
          { scope: "global", field: "trace", amount: -5 },
        ],
      },
    ],
  },
  {
    id: "street_protest_wave",
    titleKey: "event.street_protest_wave.title",
    bodyKey: "event.street_protest_wave.body",
    severity: "success",
    weight: 0.95,
    cooldownDays: 60,
    target: "highest_infiltration",
    conditions: { minDay: 25, minAllianceLevel: 1 },
    choices: [
      {
        id: "amplify",
        labelKey: "event.street_protest_wave.amplify",
        effects: [
          { scope: "global", field: "legitimacy", amount: 10 },
          { scope: "region", field: "defense", amount: -12 },
          { scope: "global", field: "powerStability", amount: -8 },
        ],
      },
      {
        id: "covert_harvest",
        labelKey: "event.street_protest_wave.harvest",
        effects: [
          { scope: "resource", field: "credits", amount: 65 },
          { scope: "global", field: "trace", amount: -2 },
        ],
      },
    ],
  },
];

export const eventById: Record<string, GameEventDefinition> = Object.fromEntries(
  events.map((e) => [e.id, e]),
);
