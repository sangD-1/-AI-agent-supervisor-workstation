// src/components/TemplateModal.js
import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  Box,
  Flex,
  Text,
  Input,
  Select,
  Textarea,
  Button,
  Badge,
  HStack,
  VStack,
  SimpleGrid,
  IconButton,
  Icon,
  useToast,
} from '@chakra-ui/react';
import {
  FiCheck,
  FiX,
  FiBold,
  FiItalic,
  FiUnderline,
  FiList,
  FiCheckCircle,
} from 'react-icons/fi';

const TemplateModal = ({ isOpen, onClose, onSave, editingTemplate = null }) => {
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Chat');
  const [content, setContent] = useState('');
  const [isShared, setIsShared] = useState(true);
  const [channel, setChannel] = useState('Website');
  const [journey, setJourney] = useState('Onboarding');
  const toast = useToast();

  useEffect(() => {
    if (editingTemplate) {
      setName(editingTemplate.name || '');
      setTitle(editingTemplate.title || '');
      setCategory(editingTemplate.category || 'Chat');
      setContent(editingTemplate.content || '');
      setIsShared(editingTemplate.isShared !== undefined ? editingTemplate.isShared : true);
      setChannel(editingTemplate.channel || 'Website');
      setJourney(editingTemplate.journey || 'Onboarding');
    } else {
      setName('');
      setTitle('');
      setCategory('Chat');
      setContent('Hi <user name>! Welcome to <company name>. How may I be of help today?');
      setIsShared(true);
      setChannel('Website');
      setJourney('Onboarding');
    }
  }, [editingTemplate, isOpen]);

  // Live variable preview
  const previewRendered = useMemo(() => {
    let text = content;
    text = text.replace(/\{\{user name\}\}/gi, 'Alex');
    text = text.replace(/<user name>/gi, 'Alex');
    text = text.replace(/\{\{customer_name\}\}/gi, 'Alex');
    text = text.replace(/\{\{company name\}\}/gi, 'ABC Company');
    text = text.replace(/<company name>/gi, 'ABC Company');
    text = text.replace(/\{\{expected_date\}\}/gi, 'tomorrow afternoon');
    text = text.replace(/\{\{order_number\}\}/gi, 'ORD-29384');
    text = text.replace(/\{\{refund_amount\}\}/gi, '₹8,420');
    return text;
  }, [content]);

  // Detected variables
  const detectedVariables = useMemo(() => {
    const list = [];
    const double = /\{\{([^}]+)\}\}/g;
    const angle = /<([^>]+)>/g;
    let m;
    while ((m = double.exec(content)) !== null) {
      if (!list.includes(m[1].trim())) list.push(m[1].trim());
    }
    while ((m = angle.exec(content)) !== null) {
      if (!list.includes(m[1].trim())) list.push(m[1].trim());
    }
    return list;
  }, [content]);

  const handleSubmit = () => {
    if (!name.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Template name is required.',
        status: 'error',
      });
      return;
    }

    if (!content.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Template content cannot be empty.',
        status: 'error',
      });
      return;
    }

    onSave({
      name: name.trim(),
      title: title.trim() || name.trim(),
      category,
      content: content.trim(),
      isShared,
      channel,
      journey,
      variables: detectedVariables.map((v) => ({ name: v, description: `Variable: ${v}` })),
    });

    onClose();
  };

  const insertVariablePlaceholder = (varName) => {
    setContent((prev) => `${prev} {{${varName}}}`);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="5xl" isCentered>
      <ModalOverlay bg="blackAlpha.600" backdropFilter="blur(3px)" />
      <ModalContent borderRadius="16px" overflow="hidden" maxW="980px" m={4}>
        <Flex minH="540px" direction={{ base: 'column', md: 'row' }}>
          {/* Left Form Edit Area */}
          <Box flex="1.2" p={6} bg="white">
            <Text fontSize="16px" fontWeight="800" color="#1e153b" mb={4}>
              {editingTemplate ? 'Edit Template' : 'Create Template'}
            </Text>

            <VStack spacing={3.5} align="stretch">
              <Box>
                <Text fontSize="11px" fontWeight="700" color="#475569" mb={1}>
                  Name *
                </Text>
                <Input
                  placeholder="Template name (e.g. Welcome new visitor)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  borderRadius="8px"
                  fontSize="sm"
                />
              </Box>

              <Box>
                <Text fontSize="11px" fontWeight="700" color="#475569" mb={1}>
                  Title / Subtitle
                </Text>
                <Input
                  placeholder="Say Hi to welcome new visitors!"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  borderRadius="8px"
                  fontSize="sm"
                />
              </Box>

              <SimpleGrid columns={2} spacing={3}>
                <Box>
                  <Text fontSize="11px" fontWeight="700" color="#475569" mb={1}>
                    Category
                  </Text>
                  <Select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    borderRadius="8px"
                    fontSize="sm"
                  >
                    <option value="Chat">Chat</option>
                    <option value="Onboarding">Onboarding</option>
                    <option value="Returns">Returns</option>
                    <option value="Shipping">Shipping</option>
                    <option value="Billing">Billing</option>
                  </Select>
                </Box>

                <Box>
                  <Text fontSize="11px" fontWeight="700" color="#475569" mb={1}>
                    Channel
                  </Text>
                  <Select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value)}
                    borderRadius="8px"
                    fontSize="sm"
                  >
                    <option value="Website">Website</option>
                    <option value="Messenger">Messenger</option>
                    <option value="Email">Email</option>
                    <option value="Mobile">Mobile</option>
                  </Select>
                </Box>
              </SimpleGrid>

              <Box>
                <Flex justify="space-between" align="center" mb={1}>
                  <Text fontSize="11px" fontWeight="700" color="#475569">
                    Content *
                  </Text>
                  <HStack spacing={1} flexWrap="wrap">
                    <Text fontSize="10px" color="#94a3b8">Insert:</Text>
                    <Badge
                      fontSize="9px"
                      cursor="pointer"
                      onClick={() => insertVariablePlaceholder('customer_name')}
                      _hover={{ bg: '#e2d9f3' }}
                      bg="#f1f5f9"
                      color="#48347e"
                    >
                      + {"{{customer_name}}"}
                    </Badge>
                    <Badge
                      fontSize="9px"
                      cursor="pointer"
                      onClick={() => insertVariablePlaceholder('order_id')}
                      _hover={{ bg: '#e2d9f3' }}
                      bg="#f1f5f9"
                      color="#48347e"
                    >
                      + {"{{order_id}}"}
                    </Badge>
                    <Badge
                      fontSize="9px"
                      cursor="pointer"
                      onClick={() => insertVariablePlaceholder('delivery_date')}
                      _hover={{ bg: '#e2d9f3' }}
                      bg="#f1f5f9"
                      color="#48347e"
                    >
                      + {"{{delivery_date}}"}
                    </Badge>
                    <Badge
                      fontSize="9px"
                      cursor="pointer"
                      onClick={() => insertVariablePlaceholder('refund_amount')}
                      _hover={{ bg: '#e2d9f3' }}
                      bg="#f1f5f9"
                      color="#48347e"
                    >
                      + {"{{refund_amount}}"}
                    </Badge>
                  </HStack>
                </Flex>

                <Textarea
                  rows={5}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Hi <user name>! Welcome to <company name>. How may I be of help today?"
                  borderRadius="8px"
                  fontSize="sm"
                />

                {/* Editor Toolbar Simulator */}
                <Flex align="center" gap={2} mt={1.5} px={2} py={1} bg="#f8fafc" borderRadius="6px" fontSize="11px" color="#64748b">
                  <Text fontSize="11px" fontWeight="600">Sans Serif ▾</Text>
                  <Text fontSize="11px" fontWeight="600">TT ▾</Text>
                  <Icon as={FiBold} />
                  <Icon as={FiItalic} />
                  <Icon as={FiUnderline} />
                  <Icon as={FiList} />
                </Flex>
              </Box>

              {/* Share with Team toggle */}
              <Flex justify="space-between" align="center" pt={3}>
                <Button
                  size="sm"
                  variant={isShared ? 'solid' : 'outline'}
                  bg={isShared ? '#48347e' : 'white'}
                  color={isShared ? 'white' : '#475569'}
                  _hover={{ bg: isShared ? '#3a276b' : '#f1f5f9' }}
                  leftIcon={isShared ? <FiCheck /> : undefined}
                  onClick={() => setIsShared(!isShared)}
                  borderRadius="8px"
                >
                  Share with Team
                </Button>

                <HStack spacing={2}>
                  <Button size="sm" variant="outline" onClick={onClose} borderRadius="8px">
                    Cancel
                  </Button>
                  <Button size="sm" bg="#48347e" color="white" _hover={{ bg: '#3a276b' }} onClick={handleSubmit} borderRadius="8px">
                    Save
                  </Button>
                </HStack>
              </Flex>
            </VStack>
          </Box>

          {/* Right Live Preview Area */}
          <Box flex="0.8" bg="#f8fafc" borderLeft="1px solid" borderColor="#eef2f6" p={6}>
            <Text fontSize="14px" fontWeight="800" color="#1e153b" mb={1}>
              Preview
            </Text>
            <Text fontSize="11px" color="#64748b" mb={4}>
              Real-time rendering of variable substitutions
            </Text>

            <Box bg="white" p={4} borderRadius="12px" border="1px solid" borderColor="#e2e8f0" shadow="xs" mb={4}>
              <HStack spacing={2} mb={3}>
                <Badge bg="#efeafd" color="#48347e" fontSize="10px" px={2} py={0.5} borderRadius="4px">
                  ✦ {category}
                </Badge>
                <Badge bg="#f1f5f9" color="#64748b" fontSize="10px">
                  {channel}
                </Badge>
              </HStack>

              <Text fontSize="13px" color="#1e293b" lineHeight="1.6" whiteSpace="pre-wrap">
                {previewRendered}
              </Text>
            </Box>

            {/* Variable detection status */}
            <Box bg="#e6f9f0" p={3} borderRadius="8px" border="1px solid" borderColor="#bbf7d0">
              <Flex align="center" gap={2}>
                <Icon as={FiCheckCircle} color="#059669" boxSize={4} />
                <Box>
                  <Text fontSize="11px" fontWeight="700" color="#065f46">
                    {detectedVariables.length} variable{detectedVariables.length === 1 ? '' : 's'} identified
                  </Text>
                  <Text fontSize="10px" color="#047857">
                    {detectedVariables.join(', ') || 'No variables in template'}
                  </Text>
                </Box>
              </Flex>
            </Box>
          </Box>
        </Flex>
      </ModalContent>
    </Modal>
  );
};

export default TemplateModal;
