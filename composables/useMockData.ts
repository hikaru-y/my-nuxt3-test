export const useMockData = () => {
  const generateItems = (count: number) => {
    return Array.from({ length: count }, (_, i) => {
      // 7行ごとに非常に長いテキストを生成して改行をテストする
      const isLong = i % 7 === 0;
      return {
        id: i + 1,
        name: `User ${i + 1}`,
        email: `user${i + 1}@example.com`,
        role: ['Admin', 'Editor', 'Viewer'][Math.floor(Math.random() * 3)],
        lastLogin: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString().split('T')[0],
        status: ['Active', 'Inactive', 'Pending'][Math.floor(Math.random() * 3)],
        description: isLong 
          ? `[LONG TEXT] This is a very long description for user ${i + 1} that is designed to wrap across multiple lines in the table cell. It contains enough text to trigger a height change in the row, allowing us to test how the virtual scroll handles variable row heights. We need this to be quite long so that it definitely wraps even on wider screens. Let's add some more filler text here: Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.`
          : `Short description for user ${i + 1}.`,
      };
    });
  };

  const headers = [
    { title: 'ID', key: 'id' },
    { title: 'Name', key: 'name' },
    { title: 'Email', key: 'email' },
    { title: 'Role', key: 'role' },
    { title: 'Last Login', key: 'lastLogin' },
    { title: 'Status', key: 'status' },
    { title: 'Description', key: 'description' },
  ];

  return {
    generateItems,
    headers,
  };
};
