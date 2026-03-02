const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const fetchAPI = async (endpoint: string, options: any = {}) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });
    if (!res.ok) throw new Error('API request failed');
    return res.json();
};

export const getEmployees = () => fetchAPI('/employees');
export const getServices = () => fetchAPI('/services');
export const getSales = () => fetchAPI('/sales');
export const createSale = (saleData: any) => fetchAPI('/sales', {
    method: 'POST',
    body: JSON.stringify(saleData),
});
export const login = (credentials: any) => fetchAPI('/employees/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
});

export const updateCredentials = (id: number, data: any) => fetchAPI(`/employees/${id}/credentials`, {
    method: 'PUT',
    body: JSON.stringify(data),
});

export const getExpenses = () => fetchAPI('/expenses');
export const createExpense = (expenseData: any) => fetchAPI('/expenses', {
    method: 'POST',
    body: JSON.stringify(expenseData),
});

export const getPendingCommissions = () => fetchAPI('/payments/pending');
export const createPayment = (paymentData: any) => fetchAPI('/payments', {
    method: 'POST',
    body: JSON.stringify(paymentData),
});
export const getPayments = () => fetchAPI('/payments');
export const getWorkLog = () => fetchAPI('/sales/work-log');


