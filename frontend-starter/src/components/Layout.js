// src/components/Layout.js
import React from 'react';
import { Box, Flex } from '@chakra-ui/react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
  const location = useLocation();
  const isDashboard = location.pathname === '/';
  const sidebarWidth = isDashboard ? '200px' : '72px';

  return (
    <Box minHeight="100vh" bg="#f8f9fc">
      {/* Top Header full width */}
      <Header />

      {/* Main Container */}
      <Flex minH="calc(100vh - 57px)">
        {/* Left Fixed Sidebar */}
        <Sidebar />

        {/* Page Content Body */}
        <Box
          as="main"
          flex="1"
          ml={{ base: 0, md: sidebarWidth }}
          p={{ base: 3, md: 5 }}
          minH="calc(100vh - 57px)"
          overflowX="hidden"
          transition="margin-left 0.2s ease"
        >
          {children}
        </Box>
      </Flex>
    </Box>
  );
};

export default Layout;
