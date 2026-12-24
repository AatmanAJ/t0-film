/** The records of the accounting map, where they lie, and how they are linked. */
import type { Vec2 } from "../engine/shape.ts";
import type { Stage } from "../engine/stage.ts";
import { linkName, mapLink, mapNode, type MapNode } from "./mapNodes.ts";

export interface Placed {
  readonly node: MapNode;
  readonly at: Vec2;
}

export interface Link {
  readonly from: Vec2;
  readonly to: Vec2;
  readonly name: LinkName;
  /** Where the baseline of the name starts. */
  readonly nameAt: Vec2;
}

export interface MapContent {
  readonly records: readonly Placed[];
  readonly links: readonly Link[];
}

type LinkName = "LeapfinInvoice" | "LeapfinCustomer";
/** How wide a gap each name leaves in its link. */
const NAME_GAP: Record<LinkName, number> = { LeapfinInvoice: 59, LeapfinCustomer: 74 };

const PAID = { id: "t0_invoice_stg_731d32a8f0a5ab01ec38", amount: "50,000.00", date: "Aug 1, 2026", open: true } as const;
const CUSTOMER: MapNode = { title: "Customer", id: "t0_customer_stg_44a721aafdf9487a", date: "Aug 18, 2026", color: "lime" };

const line = (title: string, id: string, amount: string, date: string): MapNode => ({ title, id, amount, date, color: "green" });

/** One invoice between its line and its customer. */
export const CHAIN: MapContent = {
  records: [
    { at: [632.8, 512.9], node: line("Invoice Line", "t0_inv_line_stg_e565a48667a384bf", "50,000.00", "Aug 1, 2026") },
    { at: [968.6, 521.2], node: { ...PAID, title: "Invoice", color: "red" } },
    { at: [1289.1, 526.5], node: CUSTOMER },
  ],
  links: [
    { from: [835, 572.3], to: [965.5, 580.7], name: "LeapfinInvoice", nameAt: [873.5, 579] },
    { from: [1169.6, 580.7], to: [1286, 575.8], name: "LeapfinCustomer", nameAt: [1196.2, 580.8] },
  ],
};

const LINES_X = 663.8;
const BILLS_X = 1001;
/** Where the links leave the first column, and where they meet the second and the third. */
const OUT = 865;
const [BILL, BANK, SECOND_BILL] = [[998, 452.3], [998, 602], [998, 746.7]] as const satisfies readonly Vec2[];
const [BILLS_OUT, CUSTOMER_IN] = [1202, [1321.5, 601.8]] as const;
const NAMES = { invoice: 905.1, customer: 1224.3 } as const;

/** Everything that customer has to do with, column by column. */
export const FULL_MAP: MapContent = {
  records: [
    { at: [LINES_X, 253.9], node: line("Invoice Line", "t9_inv_net_stg_d6a3b82e5f14c9704", "67,500.00", "Aug 28, 2026") },
    { at: [LINES_X, 393.9], node: line("Payment Line", "p1_pmt_clr_stg_5e81f2a9d047c63b8", "23,100.00", "Jul 9, 2026") },
    { at: [LINES_X, 533.5], node: line("Bill Line", "b7_bil_pay_stg_3f92c7d41ab8e052a", "12,450.00", "Mar 14, 2026") },
    { at: [LINES_X, 678.8], node: line("Invoice Line", "t3_inv_rec_stg_a8d4e17f6c23b90d5", "8,750.50", "Jun 22, 2026") },
    { at: [LINES_X, 818.8], node: line("Bill Line", "b4_bil_due_stg_c72df98a1b5e403d6", "3,275.80", "May 3, 2026") },
    { at: [BILLS_X, 399.4], node: { ...PAID, title: "Bill", color: "blue" } },
    { at: [BILLS_X, 542.1], node: { ...PAID, title: "Bank Transaction", color: "red" } },
    { at: [BILLS_X, 684.4], node: { ...PAID, title: "Biill", color: "blue" } },
    { at: [1323.8, 547.3], node: CUSTOMER },
  ],
  links: [
    { from: [OUT, 313.6], to: BILL, name: "LeapfinInvoice", nameAt: [NAMES.invoice, 387.35] },
    { from: [OUT, 451.8], to: BILL, name: "LeapfinInvoice", nameAt: [NAMES.invoice, 454.9] },
    { from: [OUT, 593.2], to: BILL, name: "LeapfinInvoice", nameAt: [NAMES.invoice, 522.4] },
    { from: [OUT, 593.2], to: BANK, name: "LeapfinInvoice", nameAt: [NAMES.invoice, 599.85] },
    { from: [OUT, 593.2], to: SECOND_BILL, name: "LeapfinInvoice", nameAt: [NAMES.invoice, 679.3] },
    { from: [OUT, 737.6], to: SECOND_BILL, name: "LeapfinInvoice", nameAt: [NAMES.invoice, 746.8] },
    { from: [OUT, 878.5], to: SECOND_BILL, name: "LeapfinInvoice", nameAt: [NAMES.invoice, 824.25] },
    { from: [BILLS_OUT, 455.9], to: CUSTOMER_IN, name: "LeapfinCustomer", nameAt: [NAMES.customer, 522.4] },
    { from: [BILLS_OUT, 743.9], to: CUSTOMER_IN, name: "LeapfinCustomer", nameAt: [NAMES.customer, 674.35] },
  ],
};

export function drawMap(stage: Stage, { records, links }: MapContent, named: boolean): void {
  for (const { from, to } of links) mapLink(stage, from, to);
  for (const { name, nameAt: [x, y] } of named ? links : []) linkName(stage, name, x, y, NAME_GAP[name]);
  for (const { node, at: [x, y] } of records) stage.within({ x, y }, () => mapNode(stage, node));
}
