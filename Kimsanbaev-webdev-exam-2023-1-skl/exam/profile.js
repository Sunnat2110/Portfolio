async function getOrdersList() {
    const ORDERS_LIST_URL = new URL("http://exam-2023-1-api.std-900.ist.mospolytech.ru/api/orders");
    ORDERS_LIST_URL.searchParams.append('api_key', "dc8609d7-7ac0-4bfc-99a0-f513824c0b13");

    try {
        let response = await fetch(ORDERS_LIST_URL.toString());
        let content = await response.json();
        return content;
    }
    catch {
        showNotification("Произошла ошибка при загрузке списка заявок", "failure");
    }
}