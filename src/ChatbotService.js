export default class ChatbotService {
  constructor() {
    this.baseUrl = 'http://127.0.0.1:8000/api/v1';
  }

  /**
   * Returns the support status from a demo toggle.
   * Replace the placeholder block with a real API request when Laravel is ready.
   *
   * Example for future implementation:
   *   const response = await fetch(`${this.baseUrl}/support-status`);
   *   const json = await response.json();
   *   return Boolean(json.is_online);
   *
   * Or with axios:
   *   const response = await axios.get(`${this.baseUrl}/support-status`);
   *   return Boolean(response.data.is_online);
   */
  async checkSupportStatus(mockSwitch) {
    return Boolean(mockSwitch);
  }
}
