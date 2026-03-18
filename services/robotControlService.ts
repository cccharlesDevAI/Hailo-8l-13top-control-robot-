
export const sendCommandToRobot = async (command: string, payload: any, baseUrl: string): Promise<{ success: true; message: string }> => {
  // Ensure the protocol is present
  const protocol = baseUrl.startsWith('http') ? '' : 'http://';
  const url = `${protocol}${baseUrl}/command`;
  
  try {
    const response = await fetch(url, {
        method: 'POST',
        mode: 'cors', // Explicitly enable CORS
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ command, payload }),
    });

    if (!response.ok) {
        throw new Error(`Server Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, message: data.message || 'Command Sent' };
  } catch (error) {
    // Re-throw so the UI knows it failed
    console.error("Command Error:", error);
    throw new Error(`Connection Error: Could not reach robot at ${baseUrl}. Is server.py running?`);
  }
};
