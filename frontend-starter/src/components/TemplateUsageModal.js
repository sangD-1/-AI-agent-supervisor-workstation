// src/components/TemplateUsageModal.js
import React, { useState, useMemo, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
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
  Tooltip,
} from '@chakra-ui/react';
import {
  FiSearch,
  FiStar,
  FiCheckCircle,
  FiMail,
  FiGlobe,
  FiSmartphone,
  FiMessageSquare,
  FiX,
  FiSend,
  FiAlertTriangle,
} from 'react-icons/fi';
import { useAppData } from '../context/AppDataContext';

const TemplateUsageModal = ({ isOpen, onClose, onSelectTemplate, onSendDirectly, activeCustomer }) => {
  const { templates } = useAppData();
  const toast = useToast();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedChannel, setSelectedChannel] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id || 'template-001');
  const [previewCustomerName, setPreviewCustomerName] = useState(activeCustomer?.name || 'Elena Vasquez');
  const [variableValues, setVariableValues] = useState({});

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return templates.filter((tpl) => {
      const matchesSearch =
        searchQuery === '' ||
        tpl.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tpl.title && tpl.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        tpl.content.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCat =
        selectedCategory === 'All' ||
        tpl.category?.toLowerCase() === selectedCategory.toLowerCase() ||
        tpl.journey?.toLowerCase() === selectedCategory.toLowerCase();

      const matchesChan =
        selectedChannel === 'all' ||
        tpl.channel?.toLowerCase() === selectedChannel.toLowerCase();

      const matchesTab =
        activeTab === 'all' ||
        (activeTab === 'team' && tpl.isShared) ||
        (activeTab === 'recent' && (tpl.usesCount || 0) > 80);

      return matchesSearch && matchesCat && matchesChan && matchesTab;
    });
  }, [templates, searchQuery, selectedCategory, selectedChannel, activeTab]);

  const selectedTemplate =
    templates.find((t) => t.id === selectedTemplateId) ||
    filteredTemplates[0] ||
    templates[0];

  // Detect variables in the selected template: {{variable_name}} and <variable_name>
  const detectedVariables = useMemo(() => {
    if (!selectedTemplate?.content) return [];
    const vars = [];
    const doubleCurly = /\{\{([^}]+)\}\}/g;
    let match;
    while ((match = doubleCurly.exec(selectedTemplate.content)) !== null) {
      const v = match[1].trim();
      if (!vars.includes(v)) vars.push(v);
    }
    const angleBracket = /<([^>]+)>/g;
    while ((match = angleBracket.exec(selectedTemplate.content)) !== null) {
      const v = match[1].trim();
      if (!vars.includes(v)) vars.push(v);
    }
    return vars;
  }, [selectedTemplate]);

  // Pre-fill variable defaults based on activeCustomer context
  useEffect(() => {
    if (!selectedTemplate) return;
    const initial = {};
    detectedVariables.forEach((v) => {
      const vNorm = v.toLowerCase().replace(/[\s_]/g, '');
      if (vNorm.includes('customer') || vNorm === 'name' || vNorm.includes('user')) {
        initial[v] = activeCustomer?.customerName || activeCustomer?.name || previewCustomerName || 'Elena Vasquez';
      } else if (vNorm.includes('order')) {
        initial[v] = activeCustomer?.orderNumber || activeCustomer?.orderId || 'ORD-88219';
      } else if (vNorm.includes('delivery') || vNorm.includes('date')) {
        initial[v] = 'tomorrow by 4:00 PM';
      } else if (vNorm.includes('company')) {
        initial[v] = 'ABC Company';
      } else if (vNorm.includes('refund') || vNorm.includes('amount')) {
        initial[v] = '₹8,420';
      } else {
        initial[v] = '';
      }
    });
    setVariableValues(initial);
  }, [selectedTemplate, detectedVariables, activeCustomer, previewCustomerName]);

  // Replace placeholders with supervisor values
  const resolvedContent = useMemo(() => {
    if (!selectedTemplate) return '';
    let text = selectedTemplate.content;
    detectedVariables.forEach((v) => {
      const val = variableValues[v] !== undefined && variableValues[v] !== '' ? variableValues[v] : `{{${v}}}`;
      const escaped = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      text = text.replace(new RegExp(`\\{\\{${escaped}\\}\\}`, 'gi'), val);
      text = text.replace(new RegExp(`<${escaped}>`, 'gi'), val);
    });
    return text;
  }, [selectedTemplate, detectedVariables, variableValues]);

  // Validation: ensure required variables are non-empty
  const missingVariables = useMemo(() => {
    return detectedVariables.filter((v) => !variableValues[v] || !variableValues[v].trim());
  }, [detectedVariables, variableValues]);

  const isValid = missingVariables.length === 0;

  const handleInsert = () => {
    if (!isValid) {
      toast({
        title: 'Unfilled Variables',
        description: `Please fill in required placeholders: ${missingVariables.map(v => `{{${v}}}`).join(', ')}`,
        status: 'warning',
        duration: 3500,
        isClosable: true,
      });
      return;
    }
    if (selectedTemplate) {
      onSelectTemplate(resolvedContent);
      onClose();
    }
  };

  const handleSendDirectly = () => {
    if (!isValid) {
      toast({
        title: 'Validation Error',
        description: `Cannot send message with unfilled variables: ${missingVariables.map(v => `{{${v}}}`).join(', ')}`,
        status: 'error',
        duration: 3500,
        isClosable: true,
      });
      return;
    }
    if (onSendDirectly) {
      onSendDirectly(resolvedContent);
      onClose();
    } else {
      onSelectTemplate(resolvedContent);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="6xl" isCentered>
      <ModalOverlay bg="blackAlpha.600" backdropFilter="blur(3px)" />
      <ModalContent borderRadius="16px" overflow="hidden" maxW="1150px" h="700px" m={4}>
        <Flex h="100%">
          {/* Left Category Sidebar */}
          <Box w="220px" bg="#fcfbfe" borderRight="1px solid" borderColor="#eef2f6" p={4} display={{ base: 'none', md: 'block' }}>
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

              {['Shipping', 'Returns', 'Billing', 'Onboarding', 'Support'].map((cat) => (
                <Flex
                  key={cat}
                  align="center"
                  px={2.5}
                  py={1.5}
                  borderRadius="6px"
                  bg={selectedCategory.toLowerCase() === cat.toLowerCase() ? '#efeafd' : 'transparent'}
                  color={selectedCategory.toLowerCase() === cat.toLowerCase() ? '#48347e' : '#475569'}
                  fontWeight={selectedCategory.toLowerCase() === cat.toLowerCase() ? '700' : '500'}
                  fontSize="xs"
                  cursor="pointer"
                  _hover={{ bg: '#f1f5f9' }}
                  onClick={() => setSelectedCategory(cat)}
                >
                  <HStack spacing={2}>
                    <Box w={2} h={2} borderRadius="full" bg="#7c3aed" />
                    <Text>{cat}</Text>
                  </HStack>
                </Flex>
              ))}
            </VStack>
          </Box>

          {/* Middle Template List Panel */}
          <Box flex="1" p={5} bg="white" overflowY="auto">
            <Flex justify="space-between" align="center" mb={4} flexWrap="wrap" gap={2}>
              <InputGroup size="sm" maxW="240px">
                <InputLeftElement pointerEvents="none">
                  <FiSearch color="#94a3b8" />
                </InputLeftElement>
                <Input
                  placeholder="Search templates"
                  borderRadius="8px"
                  bg="#f8fafc"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </InputGroup>

              <Select
                size="sm"
                w="130px"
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

            {/* Template Grid */}
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
              {filteredTemplates.map((t) => {
                const isSelected = selectedTemplate?.id === t.id;
                return (
                  <Box
                    key={t.id}
                    p={3.5}
                    borderRadius="12px"
                    border="2px solid"
                    borderColor={isSelected ? '#7c3aed' : '#edf2f7'}
                    bg={isSelected ? '#faf8fe' : '#ffffff'}
                    cursor="pointer"
                    onClick={() => setSelectedTemplateId(t.id)}
                    transition="all 0.15s ease"
                    _hover={{ borderColor: '#a78bfa', shadow: 'sm' }}
                  >
                    <Flex justify="space-between" align="flex-start" mb={1.5}>
                      <Box>
                        <Text fontSize="13px" fontWeight="700" color="#1e293b">
                          {t.name}
                        </Text>
                        <Text fontSize="11px" color="#64748b" noOfLines={1}>
                          {t.title || t.content.substring(0, 40)}
                        </Text>
                      </Box>
                      <Icon
                        as={FiStar}
                        boxSize={4}
                        color={t.isStarred ? '#7c3aed' : '#cbd5e1'}
                        fill={t.isStarred ? '#7c3aed' : 'none'}
                      />
                    </Flex>

                    <Flex justify="space-between" align="center" mt={2.5}>
                      <HStack spacing={1.5}>
                        <Badge bg="#efeafd" color="#48347e" fontSize="10px" px={2} py={0.5} borderRadius="4px">
                          {t.category || t.journey || 'General'}
                        </Badge>
                        <Badge bg="#f1f5f9" color="#475569" fontSize="10px" px={2} py={0.5} borderRadius="4px">
                          {t.channel || 'Website'}
                        </Badge>
                      </HStack>
                      <Text fontSize="10px" color="#94a3b8">
                        {t.usesCount || 10} uses
                      </Text>
                    </Flex>
                  </Box>
                );
              })}
            </SimpleGrid>
          </Box>

          {/* Right Live Preview & Variable Substitution Panel */}
          <Box w={{ base: '100%', md: '360px' }} bg="#f8fafc" borderLeft="1px solid" borderColor="#eef2f6" p={4} display="flex" flexDirection="column" justifyContent="space-between">
            <Box overflowY="auto" pr={1} maxH="580px">
              <Heading size="xs" color="#1e153b" fontWeight="800" mb={0.5}>
                Variables & Preview
              </Heading>
              <Text fontSize="11px" color="#64748b" mb={3}>
                Fill variable placeholders and review message.
              </Text>

              {/* Dynamic Variable Input Form */}
              {detectedVariables.length > 0 ? (
                <Box bg="white" p={3.5} borderRadius="10px" border="1px solid" borderColor="#e2e8f0" shadow="xs" mb={3}>
                  <Flex justify="space-between" align="center" mb={2}>
                    <Text fontSize="11px" fontWeight="800" color="#334155" textTransform="uppercase" letterSpacing="0.04em">
                      Detected Variables ({detectedVariables.length})
                    </Text>
                    {isValid ? (
                      <Badge bg="#e6f9f0" color="#059669" fontSize="9px" px={1.5} py={0.5} borderRadius="4px">
                        ✓ All filled
                      </Badge>
                    ) : (
                      <Badge bg="#fee2e2" color="#dc2626" fontSize="9px" px={1.5} py={0.5} borderRadius="4px">
                        {missingVariables.length} required
                      </Badge>
                    )}
                  </Flex>

                  <VStack spacing={2} align="stretch">
                    {detectedVariables.map((varName) => (
                      <Box key={varName}>
                        <Flex justify="space-between" align="center" mb={0.5}>
                          <Text fontSize="10px" fontWeight="700" color="#475569">
                            {`{{${varName}}}`} <Text as="span" color="red.500">*</Text>
                          </Text>
                          {!variableValues[varName]?.trim() && (
                            <Text fontSize="9px" color="red.500">Required</Text>
                          )}
                        </Flex>
                        <Input
                          size="xs"
                          borderRadius="6px"
                          placeholder={`Enter value for ${varName}`}
                          value={variableValues[varName] || ''}
                          onChange={(e) =>
                            setVariableValues((prev) => ({ ...prev, [varName]: e.target.value }))
                          }
                          borderColor={!variableValues[varName]?.trim() ? 'red.300' : 'gray.200'}
                          focusBorderColor="#7c3aed"
                          bg="#fafafa"
                        />
                      </Box>
                    ))}
                  </VStack>
                </Box>
              ) : (
                <Box bg="#f1f5f9" p={2.5} borderRadius="8px" mb={3}>
                  <Text fontSize="11px" color="#64748b">
                    No variable placeholders in this template.
                  </Text>
                </Box>
              )}

              {/* Rendered Live Preview */}
              <Text fontSize="10px" fontWeight="700" color="#94a3b8" textTransform="uppercase" letterSpacing="0.05em" mb={1}>
                Message Preview
              </Text>
              <Box bg="white" p={3.5} borderRadius="10px" border="1px solid" borderColor="#e2e8f0" shadow="xs" mb={3}>
                <Flex align="center" gap={2} mb={2}>
                  <Box w={5} h={5} borderRadius="full" bg="#7c3aed" display="flex" alignItems="center" justifyContent="center">
                    <Text fontSize="10px" color="white" fontWeight="bold">S</Text>
                  </Box>
                  <Text fontSize="11px" fontWeight="700" color="#1e293b">
                    Supervisor Reply Preview
                  </Text>
                </Flex>

                <Text fontSize="12px" color="#334155" whiteSpace="pre-wrap" lineHeight="1.5">
                  {resolvedContent}
                </Text>
              </Box>

              {/* Variable Status Indicator */}
              {isValid ? (
                <Box bg="#e6f9f0" p={2} borderRadius="8px" border="1px solid" borderColor="#bbf7d0" mb={2}>
                  <Flex align="center" gap={1.5}>
                    <Icon as={FiCheckCircle} color="#059669" boxSize={3.5} />
                    <Text fontSize="10px" fontWeight="700" color="#065f46">
                      Ready to send • All placeholders substituted
                    </Text>
                  </Flex>
                </Box>
              ) : (
                <Box bg="#fff1f2" p={2} borderRadius="8px" border="1px solid" borderColor="#fee2e2" mb={2}>
                  <Flex align="center" gap={1.5}>
                    <Icon as={FiAlertTriangle} color="#e11d48" boxSize={3.5} />
                    <Text fontSize="10px" fontWeight="700" color="#9f1239">
                      Fill all required placeholders before sending
                    </Text>
                  </Flex>
                </Box>
              )}
            </Box>

            {/* Bottom Actions */}
            <Flex justify="space-between" align="center" pt={3} borderTop="1px solid" borderColor="#e2e8f0" gap={2}>
              <Button size="xs" variant="ghost" onClick={onClose} borderRadius="6px">
                Cancel
              </Button>
              <HStack spacing={1.5}>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={handleInsert}
                  borderRadius="6px"
                  borderColor="#cbd5e1"
                >
                  Insert to Composer
                </Button>
                <Button
                  size="xs"
                  bg="#48347e"
                  color="white"
                  _hover={{ bg: '#3b2a68' }}
                  onClick={handleSendDirectly}
                  borderRadius="6px"
                  rightIcon={<FiSend />}
                  isDisabled={!isValid}
                >
                  Confirm & Send
                </Button>
              </HStack>
            </Flex>
          </Box>
        </Flex>
      </ModalContent>
    </Modal>
  );
};

export default TemplateUsageModal;
