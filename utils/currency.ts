export const formatCurrency = (amount: number, currencyCode: string = 'PKR'): string => {
    return `${currencyCode} ${Math.round(amount).toLocaleString()}`;
};
