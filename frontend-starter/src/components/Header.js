// src/components/Header.js
import React, { useState } from 'react';
import {
  Box,
  Flex,
  Text,
  Input,
  InputGroup,
  InputLeftElement,
  Avatar,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  Badge,
  HStack,
} from '@chakra-ui/react';
import { FiSearch, FiBell, FiShield, FiSliders, FiLogOut } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const Header = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <Box
      as="header"
      position="sticky"
      top={0}
      bg="#382768"
      px={6}
      py={3}
      zIndex={100}
      boxShadow="0 2px 4px rgba(0,0,0,0.12)"
    >
      <Flex justify="space-between" align="center">
        {/* Brand Logo / Workspace Title */}
        <Flex align="center" gap={3} cursor="pointer" onClick={() => navigate('/')}>
          <Box
            w={8}
            h={8}
            borderRadius="8px"
            bg="whiteAlpha.300"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <FiShield color="white" size={18} />
          </Box>
          <Text fontSize="lg" fontWeight="bold" color="white" letterSpacing="0.02em">
            ABC Company
          </Text>
          <Badge bg="whiteAlpha.200" color="whiteAlpha.900" fontSize="10px" px={2} py={0.5} borderRadius="4px">
            Supervisor Station
          </Badge>
        </Flex>

        {/* Global Search and User Profile */}
        <Flex align="center" gap={4}>
          <InputGroup maxW="380px" size="sm">
            <InputLeftElement pointerEvents="none">
              <FiSearch color="#a598c9" />
            </InputLeftElement>
            <Input
              placeholder="Search conversations, agents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchSubmit}
              bg="whiteAlpha.150"
              border="1px solid"
              borderColor="whiteAlpha.300"
              color="white"
              _placeholder={{ color: '#a598c9' }}
              _hover={{ borderColor: 'whiteAlpha.500' }}
              _focus={{ bg: 'whiteAlpha.200', borderColor: 'purple.300', boxShadow: 'none' }}
              borderRadius="8px"
            />
          </InputGroup>

          {/* Notifications */}
          <Menu>
            <Box position="relative">
              <MenuButton
                as={IconButton}
                aria-label="Notifications"
                icon={<FiBell color="#e2d9f3" />}
                variant="ghost"
                size="sm"
                _hover={{ bg: 'whiteAlpha.200' }}
              />
              <Badge
                position="absolute"
                top="-2px"
                right="-2px"
                borderRadius="full"
                bg="red.500"
                color="white"
                fontSize="10px"
                w={4}
                h={4}
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                3
              </Badge>
            </Box>
            <MenuList zIndex={200} shadow="lg">
              <MenuItem fontSize="sm" fontWeight="600">Active SLA risk: Elena Vasquez (#84291)</MenuItem>
              <MenuItem fontSize="sm">CSR-Returns confidence dropped to 62%</MenuItem>
              <MenuItem fontSize="sm">New knowledge gap flagged in Shipping Policy</MenuItem>
            </MenuList>
          </Menu>

          {/* User Profile Avatar */}
          <Menu>
            <MenuButton>
              <HStack spacing={2} cursor="pointer">
                <Avatar
                  size="sm"
                  name="Neha Prasad"
                  getInitials={() => 'NP'}
                  bg="#edd8be"
                  color="#633917"
                  fontWeight="bold"
                  fontSize="xs"
                />
              </HStack>
            </MenuButton>
            <MenuList zIndex={200} shadow="lg">
              <Box px={3} py={2} borderBottom="1px solid" borderColor="gray.100">
                <Text fontWeight="bold" fontSize="sm">Neha Prasad</Text>
                <Text fontSize="xs" color="gray.500">Lead Operations Supervisor</Text>
              </Box>
              <MenuItem icon={<FiSliders />} onClick={() => navigate('/agent-config')}>Agent Control Room</MenuItem>
              <MenuItem icon={<FiLogOut />}>Switch Shift</MenuItem>
            </MenuList>
          </Menu>
        </Flex>
      </Flex>
    </Box>
  );
};

export default Header;
