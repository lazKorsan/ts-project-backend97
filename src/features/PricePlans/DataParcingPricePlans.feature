@PricePlans
Feature: Bir yönetici olarak API bağlantısı üzerinden course price plans'e erişebilmek istiyorum.

  @DataParcingPricePlansTC01
  Scenario:
  /api/pricePlans endpoint'ine gecerli authorization bilgileri ile
  bir GET request gönderildiginde
  donen yanıttan id listelerini, minID, maxID ve nınExistingID degerlerini gorebilmeliyim
    * PricePlans kullanicisi "admin" token ile baseUrl olusturur
    * PricePlans kullanicisi "api/pricePlans" path parametresini olusturur
    * PricePlans kullanicisi GET sorgusu gonderir
    * PricePlans kullanicisi sorgu sonucunu kayt eder
    * PricePlans kullanicisi statusCode degerinin 200 oldugunu dogrular
    * PricePlans kullanicisi "remark" bilgisinin "success" oldugunu dogrular
    * PricePlans kullanicisi ID numarlarini "data.id" jsonPathExpression degeri ile listeler
    * PricePlans kullanicisi minID degerinin "data.id" jsonPathExpression degeri ile konsola yazdirir
    * PricePlans kullanicisi maxID degerinin "data.id" jsonPathExpression degeri ile konsola yazdirir
    * PricePlans kullanicisi "data.id" jsonPathExpression degeri ile nonExistingID degeri olusturur kayt eder