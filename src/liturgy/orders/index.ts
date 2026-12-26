import type { LiturgicalDayInfo, LiturgyOrder } from "../types";
import { buildByzantineOrder, isStBasilLiturgyDay } from "./byzantineOrder";
import { buildMaroniteOrder } from "./maroniteOrder";
import { buildOrdinariateOrder } from "./ordinariateOrder";
import { buildRoman1962Order } from "./roman1962Order";
import {
  buildRomanOrdinaryOrder,
  type LiturgyOrderOptions,
} from "./romanOrdinaryOrder";
import { buildSyroMalabarOrder } from "./syroMalabarOrder";

export type { LiturgyOrderOptions };
export {
  buildRomanOrdinaryOrder,
  buildRoman1962Order,
  buildOrdinariateOrder,
  buildByzantineOrder,
  isStBasilLiturgyDay,
  buildMaroniteOrder,
  buildSyroMalabarOrder,
};

/**
 * Returns the complete offline Pew Mode Follow-Along Order for the given
 * LiturgicalDayInfo and Catholic rite.
 */
export function getLiturgyOrderForDay(
  day: LiturgicalDayInfo,
  options?: LiturgyOrderOptions,
): LiturgyOrder {
  switch (day.riteId) {
    case "roman_ordinary":
      return buildRomanOrdinaryOrder(day, options);
    case "roman_1962":
      return buildRoman1962Order(day, options);
    case "ordinariate_dw":
      return buildOrdinariateOrder(day, options);
    case "byzantine_catholic":
      return buildByzantineOrder(day, options);
    case "maronite":
      return buildMaroniteOrder(day, options);
    case "syro_malabar":
      return buildSyroMalabarOrder(day, options);
    default: {
      const _exhaustive: never = day.riteId;
      void _exhaustive;
      return buildRomanOrdinaryOrder(day, options);
    }
  }
}
