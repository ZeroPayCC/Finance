import { FinancialRecord } from '../types';

/**
 * Fetches data from the Google Apps Script Web App.
 * Assumes the Web App returns a JSON array of objects.
 */
export const fetchFinancialData = async (webAppUrl: string): Promise<FinancialRecord[]> => {
  if (!webAppUrl) {
    throw new Error('Web App URL chưa được cấu hình.');
  }

  try {
    // Append ?action=getData to ensure GAS routes this to the JSON data handler
    // instead of the default HTML page.
    const url = new URL(webAppUrl);
    url.searchParams.append('action', 'getData');

    const response = await fetch(url.toString(), {
      method: 'GET',
      redirect: 'follow', // Important for GAS redirects
    });

    // Check content type to catch HTML error pages from Google
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") === -1) {
       const text = await response.text();
       console.error("Non-JSON response:", text);
       throw new Error("Phản hồi từ Server không phải JSON (Vui lòng kiểm tra Deployment URL và hàm doGet trong Apps Script).");
    }

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu:', error);
    throw error;
  }
};

/**
 * Updates a specific row in Google Sheet via POST request.
 */
export const updateFinancialData = async (webAppUrl: string, record: FinancialRecord): Promise<any> => {
  if (!webAppUrl) {
    throw new Error('Web App URL chưa được cấu hình.');
  }

  // GAS Web App requires text/plain for POST to avoid complex CORS preflight issues with some browsers,
  // and we parse it manually in doPost(e).
  const payload = JSON.stringify({
    action: 'updateRow',
    data: record
  });

  try {
    const response = await fetch(webAppUrl, {
      method: 'POST',
      body: payload,
      headers: {
        'Content-Type': 'text/plain;charset=utf-8', 
      },
    });

    const result = await response.json();
    if (result.status === 'error') {
      throw new Error(result.message);
    }
    return result;
  } catch (error) {
    console.error('Lỗi khi cập nhật dữ liệu:', error);
    throw error;
  }
};

/**
 * Triggers the automation function runExportFromAI() via the Web App.
 */
export const triggerAutomation = async (webAppUrl: string, action: 'syncSlides' | 'sendEmail'): Promise<any> => {
  if (!webAppUrl) {
    throw new Error('Web App URL chưa được cấu hình.');
  }

  const url = new URL(webAppUrl);
  url.searchParams.append('action', action === 'syncSlides' ? 'runExportFromAI' : 'sendEmailSummary');

  try {
    const response = await fetch(url.toString(), {
      method: 'GET', 
      redirect: 'follow'
    });
    
    // Check content type again
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") === -1) {
       throw new Error("Server trả về lỗi (HTML) thay vì kết quả JSON.");
    }

    const result = await response.json();
    
    // Check logical error from GAS
    if (result.status === 'error') {
        throw new Error(result.message);
    }
    
    return result;
  } catch (error) {
    console.error(`Lỗi thực thi tác vụ ${action}:`, error);
    throw error;
  }
};