@PricePlans
  Feature: Bir yönetici olarak API baglantisi üzerinden belirtilen id numarasına sahip course price plan'in detaylı bilgilerine erisebilmeliyim.
    @US012TC01_ATID_get_get
    Scenario: Pozitive --> get, GET [ADMIN=TRUE],[ID={minID}]
    /api/pricePlan/{id} endpoint'ine
    gecerli authorization bilgileri ve dogru data (id) iceren
    bir GET request gönderildiginde
    dönen status code'in 200 ve
    response body'deki remark bilgisinin "success" oldugu dogrulanmali.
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
      * PricePlans kullanicisi "data.id" degerinin 28 oldugunu dogrular
      * PricePlans kullanicisi minID degeri ile sorgudan donen ID degerinin esit oldugunu dogrular
