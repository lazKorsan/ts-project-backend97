@PricePlans
Feature: Bir yönetici olarak API baglantisi üzerinden belirtilen id numarasına sahip course price plan'in detaylı bilgilerine erisebilmeliyim.

  @US012TC02_ATID_get_get
  Scenario: Pozitive --> get, GET [ADMIN=TRUE],[ID={minID}]
  Response body icindeki list datalarının
  (id, creator_id, webinar_id, bundle_id, start_date, end_date, discount, capacity,
  order, created_at, updated_at, deleted_at, title, id, ticket_id, locale, title) içerikleri doğrulanmali.
    * PricePlans kullanicisi "admin" token ile baseUrl olusturur
    * PricePlans kullanicisi "api/pricePlans" path parametresini olusturur
    * PricePlans kullanicisi GET sorgusu gonderir
    * PricePlans kullanicisi statusCode degerinin 200 oldugunu dogrular
    * PricePlans kullanicisi "remark" bilgisinin "success" oldugunu dogrular
    * PricePlans kullanicisi minID degerinin "data.id" jsonPathExpression degeri ile konsola yazdirir
    * PricePlans kullanicisi "api/pricePlan/{minID}" path parametresini olusturur
    * PricePlans kullanicisi GET sorgusu gonderir
    * PricePlans kullanicisi sorgu sonucunu kayt eder
    * PricePlans kullanicisi statusCode degerinin 200 oldugunu dogrular
    * PricePlans kullanicisi "remark" bilgisinin "success" oldugunu dogrular
    * PricePlans kullanicisi "remark" bilgisinin "success" oldugunu dogrular
    * PricePlans kullanicisi "data.id" degerinin 28 oldugunu dogrular
    * PricePlans kullanicisi "data.creator_id" degerinin 1015 oldugunu dogrular
    * PricePlans kullanicisi "data.webinar_id" degerinin 2002 oldugunu dogrular
    * PricePlans kullanicisi "data.discount" degerinin 20 oldugunu dogrular
    * PricePlans kullanicisi "data.capacity" degerinin 50 oldugunu dogrular
    * PricePlans kullanicisi "data.bundle_id" bilgisinin "null" oldugunu dogrular
    * PricePlans kullanicisi "data.order" bilgisinin "null" oldugunu dogrular
    * PricePlans kullanicisi "data.title" bilgisinin "null" oldugunu dogrular
    * PricePlans kullanicisi "data.translations.0.locale" bilgisinin "en" oldugunu dogrular
    * PricePlans kullanicisi minID degeri ile sorgudan donen ID degerinin esit oldugunu dogrular