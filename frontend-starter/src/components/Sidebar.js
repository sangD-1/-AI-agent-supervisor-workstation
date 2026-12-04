// src/components/Sidebar.js
import React from 'react';
import {
  Box,
  Flex,
  Text,
  VStack,
  Icon,
  Tooltip,
} from '@chakra-ui/react';
import { Link, useLocation } from 'react-router-dom';
import {
  FiHome,
  FiMessageSquare,
  FiBriefcase,
  FiZap,
  FiSettings,
} from 'react-icons/fi';

const Sidebar = () => {
  const location = useLocation();

  const isCurrent = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const navItems = [
    { name: 'Dashboard', icon: FiHome, path: '/' },
    { name: 'Conversations', icon: FiMessageSquare, path: '/conversation' },
    { name: 'AI Agents', icon: FiBriefcase, path: '/agent-config' },
    { name: 'Templates', icon: FiZap, path: '/templates' },
  ];

  // We show full width sidebar on Dashboard, slim sidebar on other pages or desktop toggle
  const isDashboard = location.pathname === '/';

  return (
    <Box
      position="fixed"
      left={0}
      top="57px" // Height of top header
      bottom={0}
      w={isDashboard ? '200px' : '72px'}
      bg="white"
      borderRight="1px solid"
      borderColor="#e2e8f0"
      py={5}
      px={isDashboard ? 3 : 2}
      zIndex={90}
      display={{ base: 'none', md: 'flex' }}
      flexDirection="column"
      justifyContent="space-between"
      transition="width 0.2s ease"
    >
      <VStack spacing={2} align="stretch">
        {navItems.map((item) => {
          const active = isCurrent(item.path);
          return (
            <Tooltip
              key={item.path}
              label={item.name}
              placement="right"
              isDisabled={isDashboard}
              hasArrow
            >
              <Flex
                as={Link}
                to={item.path === '/conversation' ? '/conversation/conv-84291' : item.path}
                align="center"
                justify={isDashboard ? 'flex-start' : 'center'}
                px={isDashboard ? 3 : 0}
                py={2.5}
                borderRadius="10px"
                bg={active ? '#ebe8f5' : 'transparent'}
                color={active ? '#3b236e' : '#64748b'}
                fontWeight={active ? '700' : '500'}
                fontSize="sm"
                cursor="pointer"
                _hover={{
                  bg: active ? '#ebe8f5' : '#f8f9fc',
                  color: '#3b236e',
                }}
                transition="all 0.15s ease"
              >
                <Icon as={item.icon} boxSize={5} mr={isDashboard ? 3 : 0} />
                {isDashboard && <Text noOfLines={1}>{item.name}</Text>}
              </Flex>
            </Tooltip>
          );
        })}
      </VStack>

      {/* Bottom Settings Link */}
      <Box pt={4} borderTop="1px solid" borderColor="#f1f5f9">
        <Tooltip label="Settings" placement="right" isDisabled={isDashboard} hasArrow>
          <Flex
            as={Link}
            to="/agent-config"
            align="center"
            justify={isDashboard ? 'flex-start' : 'center'}
            px={isDashboard ? 3 : 0}
            py={2.5}
            borderRadius="10px"
            color="#64748b"
            fontSize="sm"
            fontWeight="500"
            _hover={{ bg: '#f8f9fc', color: '#1e293b' }}
            cursor="pointer"
          >
            <Icon as={FiSettings} boxSize={5} mr={isDashboard ? 3 : 0} />
            {isDashboard && <Text>Settings</Text>}
          </Flex>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default Sidebar;
