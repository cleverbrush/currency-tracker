import { array, object, string } from "@cleverbrush/schema";
import {
  defineApi,
  endpoint,
  route,
  SubscriptionBuilder,
} from "@cleverbrush/server/contract";
import * as S from "./schemas.js";

export const api = defineApi({
  auth: {
    register: endpoint
      .resource("/api/auth/register")
      .post()
      .body(S.RegisterBody)
      .responses({ 201: S.AuthResponse }),
    login: endpoint
      .resource("/api/auth/login")
      .post()
      .body(S.LoginBody)
      .responses({ 200: S.AuthResponse }),
    logout: endpoint
      .resource("/api/auth/logout")
      .authorize(S.PrincipalSchema)
      .post()
      .responses({ 204: null }),
    me: endpoint
      .resource("/api/auth/me")
      .authorize(S.PrincipalSchema)
      .get()
      .responses({ 200: S.MeResponse }),
  },
  currencies: {
    list: endpoint
      .resource("/api/currencies")
      .get()
      .responses({ 200: array(S.CurrencySchema) }),
  },
  rates: {
    latest: endpoint
      .resource("/api/rates/latest")
      .get()
      .query(object({ base: string().optional() }))
      .responses({ 200: S.LatestRatesResponse }),
    history: endpoint
      .resource("/api/rates/history")
      .get()
      .query(
        object({
          base: string(),
          target: string(),
          from: string(),
          to: string(),
        }),
      )
      .responses({ 200: S.HistoryResponse }),
    convert: endpoint
      .resource("/api/convert")
      .post()
      .body(S.ConvertBody)
      .responses({ 200: S.ConvertResponse }),
  },
  watchlist: {
    list: endpoint
      .resource("/api/watchlist")
      .authorize(S.PrincipalSchema)
      .get()
      .responses({ 200: array(S.WatchlistItem) }),
    add: endpoint
      .resource("/api/watchlist")
      .authorize(S.PrincipalSchema)
      .post()
      .body(S.AddWatchlistBody)
      .responses({ 201: S.WatchlistItem }),
    remove: endpoint
      .resource("/api/watchlist")
      .authorize(S.PrincipalSchema)
      .delete(route({ id: string() })`/${(t) => t.id}`)
      .responses({ 204: null }),
  },
  alerts: {
    list: endpoint
      .resource("/api/alerts")
      .authorize(S.PrincipalSchema)
      .get()
      .responses({ 200: array(S.AlertSchema) }),
    create: endpoint
      .resource("/api/alerts")
      .authorize(S.PrincipalSchema)
      .post()
      .body(S.CreateAlertBody)
      .responses({ 201: S.AlertSchema }),
    remove: endpoint
      .resource("/api/alerts")
      .authorize(S.PrincipalSchema)
      .delete(route({ id: string() })`/${(t) => t.id}`)
      .responses({ 204: null }),
  },
  ws: {
    liveRates: new SubscriptionBuilder("/ws/rates/live")
      .incoming(S.LiveSubscribeMessage)
      .outgoing(S.LiveRateMessage),
    liveAlerts: new SubscriptionBuilder("/ws/alerts")
      .authorize(S.PrincipalSchema)
      .outgoing(S.AlertTriggerMessage),
  },
});
