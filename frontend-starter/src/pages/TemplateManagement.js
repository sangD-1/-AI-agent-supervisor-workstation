// src/pages/TemplateManagement.js
import React, { useState, useMemo } from 'react';
import {
  Box,
  Flex,
  Heading,
  Text,
  Input,
  InputGroup,
  InputLeftElement,
  Button,
  Badge,
  Select,
  VStack,
  HStack,
  SimpleGrid,
  IconButton,
  Icon,
  useToast,
  useDisclosure,
} from '@chakra-ui/react';
import {
  FiSearch,
  FiPlus,
  FiTrash2,
  FiEdit2,
  FiArrowRight,
  FiStar,
  FiCheckCircle,
} from 'react-icons/fi';
import { useAppData } from '../context/AppDataContext';
import TemplateModal from '../components/TemplateModal';

const TemplateManagement = () => {
  const { templates, addTemplate, editTemplate, removeTemplate } = useAppData();
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedChannel, setSelectedChannel] = useState('all');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id || 'template-001');
  const [previewCustomer, setPreviewCustomer] = useState('Avery');

  // Modal State
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [editingTemplate, setEditingTemplate] = useState(null);

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return templates.filter((t) => {
      const matchSearch =
        searchQuery === '' ||
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.title && t.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        t.content.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCat =
        selectedCategory === 'All' ||
        t.category?.toLowerCase() === selectedCategory.toLowerCase() ||
        t.journey?.toLowerCase() === selectedCategory.toLowerCase();

      const matchChannel =
        selectedChannel === 'all' ||
        t.channel?.toLowerCase() === selectedChannel.toLowerCase();

      const matchTab =
        activeTab === 'all' ||
        (activeTab === 'team' && t.isShared) ||
        (activeTab === 'recent' && (t.usesCount || 0) > 80);

      return matchSearch && matchCat && matchChannel && matchTab;
    });
  }, [templates, searchQuery, selectedCategory, selectedChannel, activeTab]);

  const selectedTemplate =
    templates.find((t) => t.id === selectedTemplateId) ||
    filteredTemplates[0] ||
    templates[0];

  // Resolved Content for Preview
  const previewContent = useMemo(() => {
    if (!selectedTemplate) return '';
    let text = selectedTemplate.content;
    const name = previewCustomer || 'Avery';
    const company = 'ABC Company';
    const orderNo = 'ORD-29384';
    const date = 'tomorrow afternoon';
    const refund = '₹8,420';

    text = text.replace(/\{\{user name\}\}/gi, name);
    text = text.replace(/<user name>/gi, name);
    text = text.replace(/\{\{customer_name\}\}/gi, name);
    text = text.replace(/\{\{company name\}\}/gi, company);
    text = text.replace(/<company name>/gi, company);
    text = text.replace(/\{\{order_number\}\}/gi, orderNo);
    text = text.replace(/\{\{expected_date\}\}/gi, date);
    text = text.replace(/\{\{refund_amount\}\}/gi, refund);
    return text;
  }, [selectedTemplate, previewCustomer]);

  const handleOpenCreate = () => {
    setEditingTemplate(null);
    onOpen();
  };

  const handleOpenEdit = (t, e) => {
    e.stopPropagation();
    setEditingTemplate(t);
    onOpen();
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await removeTemplate(id);
      toast({
        title: 'Template Deleted',
        description: 'Template removed successfully.',
        status: 'info',
        duration: 2500,
      });
    } catch (err) {
      toast({
        title: 'Delete Failed',
        description: err.message,
        status: 'error',
      });
    }
  };

  const handleSaveModal = async (tplData) => {
    try {
      if (editingTemplate) {
        await editTemplate(editingTemplate.id, tplData);
        toast({
          title: 'Template Updated',
          description: `Updated "${tplData.name}".`,
          status: 'success',
          duration: 3000,
        });
      } else {
        await addTemplate(tplData);
        toast({
          title: 'Template Created',
          description: `Created new template "${tplData.name}".`,
          status: 'success',
          duration: 3000,
        });
      }
    } catch (err) {
      toast({
        title: 'Save Failed',
        description: err.message,
        status: 'error',
      });
    }
  };

  return (
    <Box>
      {/* Top Header Row */}
      <Flex
        justify="space-between"
        align={{ base: 'flex-start', md: 'center' }}
        direction={{ base: 'column', md: 'row' }}
        mb={5}
        gap={3}
      >
        <Box>
          <Heading size="md" color="#1e153b" fontWeight="800">
            Template Governance Workspace
          </Heading>
          <Text fontSize="xs" color="#64748b" mt={0.5}>
            Manage content quality, approvals, localization, performance, and lifecycle
          </Text>
        </Box>

        <Button
          bg="#48347e"
          color="white"
          _hover={{ bg: '#3a276b' }}
          leftIcon={<FiPlus />}
          size="sm"
          borderRadius="8px"
          onClick={handleOpenCreate}
        >
          Create template
        </Button>
      </Flex>

      {/* 3-Section Workspace Layout */}
      <Flex
        bg="white"
        borderRadius="14px"
        border="1px solid"
        borderColor="#eef2f6"
        minH="calc(100vh - 160px)"
        shadow="xs"
        overflow="hidden"
        direction={{ base: 'column', lg: 'row' }}
      >
        {/* Left Category Sidebar */}
        <Box w={{ base: '100%', lg: '230px' }} bg="#fcfbfe" borderRight="1px solid" borderColor="#eef2f6" p={4}>
          <Text fontSize="11px" fontWeight="800" color="#64748b" textTransform="uppercase" letterSpacing="0.05em" mb={3}>
            Template Library
          </Text>

          <InputGroup size="xs" mb={4}>
            <InputLeftElement pointerEvents="none">
              <FiSearch color="#94a3b8" />
            </InputLeftElement>
            <Input
              placeholder="Search categories"
              borderRadius="6px"
              bg="white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </InputGroup>

          <VStack align="stretch" spacing={1} mb={4}>
            <Flex
              align="center"
              justify="space-between"
              px={2.5}
              py={1.5}
              borderRadius="6px"
              bg={selectedCategory === 'All' ? '#efeafd' : 'transparent'}
              color={selectedCategory === 'All' ? '#48347e' : '#475569'}
              fontWeight={selectedCategory === 'All' ? '700' : '500'}
              fontSize="xs"
              cursor="pointer"
              onClick={() => setSelectedCategory('All')}
            >
              <HStack spacing={2}>
                <Box w={2} h={2} borderRadius="full" bg="#7c3aed" />
                <Text>All templates</Text>
              </HStack>
              <Badge borderRadius="full" px={1.5} bg="#e2d9f3" color="#48347e" fontSize="10px">
                {templates.length}
              </Badge>
            </Flex>

            <Flex
              align="center"
              px={2.5}
              py={1.5}
              borderRadius="6px"
              color="#475569"
              fontSize="xs"
              cursor="pointer"
              _hover={{ bg: '#f1f5f9' }}
              onClick={() => setSelectedCategory('All')}
            >
              <HStack spacing={2}>
                <Box w={2} h={2} borderRadius="full" bg="#f59e0b" />
                <Text>Popular</Text>
              </HStack>
            </Flex>

            <Flex
              align="center"
              px={2.5}
              py={1.5}
              borderRadius="6px"
              color="#475569"
              fontSize="xs"
              cursor="pointer"
              _hover={{ bg: '#f1f5f9' }}
              onClick={() => setSelectedCategory('All')}
            >
              <HStack spacing={2}>
                <Box w={2} h={2} borderRadius="full" bg="#94a3b8" />
                <Text>Low use</Text>
              </HStack>
            </Flex>
          </VStack>

          <Text fontSize="10px" fontWeight="700" color="#94a3b8" textTransform="uppercase" letterSpacing="0.05em" mb={2}>
            By Journey
          </Text>
          <VStack align="stretch" spacing={1} mb={4}>
            {['Onboarding', 'Billing', 'Engagement', 'Transaction', 'Refund', 'Shipping'].map((j) => (
              <Flex
                key={j}
                align="center"
                px={2.5}
                py={1.5}
                borderRadius="6px"
                bg={selectedCategory.toLowerCase() === j.toLowerCase() ? '#efeafd' : 'transparent'}
                color={selectedCategory.toLowerCase() === j.toLowerCase() ? '#48347e' : '#475569'}
                fontWeight={selectedCategory.toLowerCase() === j.toLowerCase() ? '700' : '500'}
                fontSize="xs"
                cursor="pointer"
                onClick={() => setSelectedCategory(j)}
                _hover={{ bg: '#f8f9fc' }}
              >
                <HStack spacing={2}>
                  <Box
                    w={2}
                    h={2}
                    borderRadius="full"
                    bg={
                      j === 'Onboarding' ? '#7c3aed' :
                      j === 'Billing' ? '#3b82f6' :
                      j === 'Refund' ? '#ef4444' : '#10b981'
                    }
                  />
                  <Text>{j}</Text>
                </HStack>
              </Flex>
            ))}
          </VStack>

          <Text fontSize="10px" fontWeight="700" color="#94a3b8" textTransform="uppercase" letterSpacing="0.05em" mb={2}>
            By Channel
          </Text>
          <VStack align="stretch" spacing={1}>
            {['Email', 'Website', 'Mobile', 'Messenger', 'Chat'].map((ch) => (
              <Flex
                key={ch}
                align="center"
                px={2.5}
                py={1.5}
                borderRadius="6px"
                bg={selectedChannel.toLowerCase() === ch.toLowerCase() ? '#efeafd' : 'transparent'}
                color={selectedChannel.toLowerCase() === ch.toLowerCase() ? '#48347e' : '#475569'}
                fontWeight={selectedChannel.toLowerCase() === ch.toLowerCase() ? '700' : '500'}
                fontSize="xs"
                cursor="pointer"
                onClick={() => setSelectedChannel(selectedChannel === ch ? 'all' : ch)}
                _hover={{ bg: '#f8f9fc' }}
              >
                <HStack spacing={2}>
                  <Box w={2} h={2} borderRadius="full" bg="#64748b" />
                  <Text>{ch}</Text>
                </HStack>
              </Flex>
            ))}
          </VStack>
        </Box>

        {/* Center Template Cards Grid */}
        <Box flex="1" p={5} overflowY="auto">
          <Flex justify="space-between" align="center" mb={1}>
            <Box>
              <Heading size="sm" color="#1e153b" fontWeight="800">
                Response Templates
              </Heading>
              <Text fontSize="xs" color="#64748b">
                Choose a reply and customize it before inserting.
              </Text>
            </Box>
          </Flex>

          {/* Filter Bar */}
          <Flex gap={3} my={3} align="center" flexWrap="wrap">
            <InputGroup size="sm" flex="1" minW="220px">
              <InputLeftElement pointerEvents="none">
                <FiSearch color="#94a3b8" />
              </InputLeftElement>
              <Input
                placeholder="Search title, message, or tag"
                borderRadius="8px"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </InputGroup>

            <Select
              size="sm"
              w="140px"
              borderRadius="8px"
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value)}
            >
              <option value="all">All channels</option>
              <option value="Website">Website</option>
              <option value="Messenger">Messenger</option>
              <option value="Email">Email</option>
              <option value="Chat">Chat</option>
            </Select>

            <Select size="sm" w="130px" borderRadius="8px" defaultValue="most">
              <option value="most">Most used</option>
              <option value="newest">Newest</option>
              <option value="alpha">Alphabetical</option>
            </Select>
          </Flex>

          {/* Tabs */}
          <Flex justify="space-between" align="center" borderBottom="1px solid" borderColor="#e2e8f0" mb={4}>
            <HStack spacing={4}>
              <Button
                variant="ghost"
                size="xs"
                pb={2}
                borderBottom="2px solid"
                borderColor={activeTab === 'all' ? '#48347e' : 'transparent'}
                color={activeTab === 'all' ? '#48347e' : '#64748b'}
                fontWeight={activeTab === 'all' ? '700' : '500'}
                borderRadius="0"
                onClick={() => setActiveTab('all')}
              >
                All templates
              </Button>
              <Button
                variant="ghost"
                size="xs"
                pb={2}
                borderBottom="2px solid"
                borderColor={activeTab === 'team' ? '#48347e' : 'transparent'}
                color={activeTab === 'team' ? '#48347e' : '#64748b'}
                fontWeight={activeTab === 'team' ? '700' : '500'}
                borderRadius="0"
                onClick={() => setActiveTab('team')}
              >
                My team
              </Button>
              <Button
                variant="ghost"
                size="xs"
                pb={2}
                borderBottom="2px solid"
                borderColor={activeTab === 'recent' ? '#48347e' : 'transparent'}
                color={activeTab === 'recent' ? '#48347e' : '#64748b'}
                fontWeight={activeTab === 'recent' ? '700' : '500'}
                borderRadius="0"
                onClick={() => setActiveTab('recent')}
              >
                Recently used
              </Button>
            </HStack>
            <Text fontSize="xs" color="#94a3b8">
              {filteredTemplates.length} results
            </Text>
          </Flex>

          {/* 2x2 Template Grid with Action Icons */}
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3.5}>
            {filteredTemplates.map((t) => {
              const isSelected = selectedTemplate?.id === t.id;
              return (
                <Box
                  key={t.id}
                  p={4}
                  borderRadius="12px"
                  border="2px solid"
                  borderColor={isSelected ? '#7c3aed' : '#edf2f7'}
                  bg={isSelected ? '#faf8fe' : '#ffffff'}
                  cursor="pointer"
                  onClick={() => setSelectedTemplateId(t.id)}
                  transition="all 0.15s ease"
                  _hover={{ borderColor: '#a78bfa', shadow: 'sm' }}
                  position="relative"
                  role="group"
                >
                  <Flex justify="space-between" align="flex-start" mb={2}>
                    <Box pr={2}>
                      <Text fontSize="13px" fontWeight="700" color="#1e293b">
                        {t.name}
                      </Text>
                      <Text fontSize="11px" color="#64748b" noOfLines={2}>
                        {t.title || t.content}
                      </Text>
                    </Box>
                    <Icon
                      as={FiStar}
                      boxSize={4}
                      color={t.isStarred ? '#7c3aed' : '#cbd5e1'}
                      fill={t.isStarred ? '#7c3aed' : 'none'}
                    />
                  </Flex>

                  {/* Actions on hover (Delete, Edit, View) matching screenshot */}
                  <Flex justify="space-between" align="center" mt={3}>
                    <HStack spacing={1.5}>
                      <Badge bg="#efeafd" color="#48347e" fontSize="10px" px={2} py={0.5} borderRadius="4px">
                        {t.category || t.journey || 'General'}
                      </Badge>
                      <Badge bg="#f1f5f9" color="#475569" fontSize="10px" px={2} py={0.5} borderRadius="4px">
                        {t.channel || 'Website'}
                      </Badge>
                    </HStack>

                    <HStack spacing={1}>
                      <IconButton
                        size="xs"
                        icon={<FiTrash2 />}
                        variant="ghost"
                        colorScheme="red"
                        aria-label="Delete template"
                        onClick={(e) => handleDelete(t.id, e)}
                      />
                      <IconButton
                        size="xs"
                        icon={<FiEdit2 />}
                        variant="ghost"
                        colorScheme="purple"
                        aria-label="Edit template"
                        onClick={(e) => handleOpenEdit(t, e)}
                      />
                      <IconButton
                        size="xs"
                        icon={<FiArrowRight />}
                        variant="ghost"
                        aria-label="Select template"
                      />
                    </HStack>
                  </Flex>
                </Box>
              );
            })}
          </SimpleGrid>
        </Box>

        {/* Right Preview Panel */}
        <Box
          w={{ base: '100%', lg: '320px' }}
          bg="#f8fafc"
          borderLeft="1px solid"
          borderColor="#eef2f6"
          p={5}
          display="flex"
          flexDirection="column"
          justifyContent="space-between"
        >
          <Box>
            <Heading size="xs" color="#1e153b" fontWeight="800" mb={0.5}>
              Preview
            </Heading>
            <Text fontSize="11px" color="#64748b" mb={3}>
              Review the selected reply before inserting.
            </Text>

            <Text fontSize="10px" fontWeight="700" color="#94a3b8" textTransform="uppercase" letterSpacing="0.05em" mb={1.5}>
              Preview As
            </Text>
            <Select
              size="sm"
              bg="white"
              borderRadius="8px"
              mb={4}
              value={previewCustomer}
              onChange={(e) => setPreviewCustomer(e.target.value)}
            >
              <option value="Avery">New visitor (Avery)</option>
              <option value="Elena Vasquez">Elena Vasquez (VIP)</option>
              <option value="Marcus Lee">Marcus Lee</option>
            </Select>

            {/* Live rendered message card */}
            <Text fontSize="10px" fontWeight="700" color="#94a3b8" textTransform="uppercase" letterSpacing="0.05em" mb={1.5}>
              Live preview
            </Text>
            <Box bg="white" p={4} borderRadius="12px" border="1px solid" borderColor="#e2e8f0" shadow="xs" mb={4}>
              <Flex align="center" gap={2} mb={2}>
                <Box w={5} h={5} borderRadius="full" bg="#7c3aed" display="flex" alignItems="center" justifyContent="center">
                  <Text fontSize="10px" color="white" fontWeight="bold">S</Text>
                </Box>
                <Text fontSize="12px" fontWeight="700" color="#1e293b">
                  {selectedTemplate?.title || 'Welcome, Avery 👋'}
                </Text>
              </Flex>

              <Text fontSize="12px" color="#334155" whiteSpace="pre-wrap" lineHeight="1.5">
                {previewContent}
              </Text>

              {selectedTemplate?.category === 'Onboarding' && (
                <Button size="xs" mt={3} bg="#48347e" color="white" w="full" borderRadius="6px">
                  View getting started
                </Button>
              )}
            </Box>

            {/* Variable resolution badge */}
            <Box bg="#e6f9f0" p={2.5} borderRadius="8px" border="1px solid" borderColor="#bbf7d0" mb={3}>
              <Flex align="center" gap={2}>
                <Icon as={FiCheckCircle} color="#059669" boxSize={4} />
                <Box>
                  <Text fontSize="11px" fontWeight="700" color="#065f46">
                    2 variables resolved
                  </Text>
                  <Text fontSize="10px" color="#047857">
                    Visitor name and workspace
                  </Text>
                </Box>
              </Flex>
            </Box>

            <Text fontSize="11px" color="#94a3b8">
              You can edit the message after inserting.
            </Text>
          </Box>

          {/* Action buttons */}
          <Flex justify="flex-end" gap={2} pt={4} borderTop="1px solid" borderColor="#e2e8f0">
            <Button size="sm" variant="outline" borderRadius="8px">
              Cancel
            </Button>
            <Button
              size="sm"
              bg="#48347e"
              color="white"
              _hover={{ bg: '#3a276b' }}
              borderRadius="8px"
              onClick={() => {
                toast({
                  title: 'Template ready for use',
                  description: 'This template is active and ready to insert in conversation threads.',
                  status: 'info',
                });
              }}
            >
              Insert
            </Button>
          </Flex>
        </Box>
      </Flex>

      {/* Create / Edit Modal */}
      <TemplateModal
        isOpen={isOpen}
        onClose={onClose}
        onSave={handleSaveModal}
        editingTemplate={editingTemplate}
      />
    </Box>
  );
};

export default TemplateManagement;
