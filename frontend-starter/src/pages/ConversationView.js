// src/pages/ConversationView.js
import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Flex,
  Text,
  Button,
  VStack,
  HStack,
  Avatar,
  Badge,
  Input,
  InputGroup,
  InputLeftElement,
  Textarea,
  Progress,
  SimpleGrid,
  Icon,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useToast,
  useDisclosure,
  IconButton,
  Tooltip,
} from '@chakra-ui/react';
import {
  FiSearch,
  FiAlertTriangle,
  FiSend,
  FiUserCheck,
  FiCheckCircle,
  FiChevronDown,
  FiMic,
  FiMicOff,
} from 'react-icons/fi';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import TemplateUsageModal from '../components/TemplateUsageModal';

const ConversationView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const {
    conversations,
    sendMessage,
    interveneInConversation,
    releaseIntervention,
    updateConversationStatus,
  } = useAppData();

  const [searchFilter, setSearchFilter] = useState('');
  const [replyText, setReplyText] = useState('');
  const [feedbackNotes, setFeedbackNotes] = useState('Customer has experienced repeated delivery delays. Waived return fee per supervisor override policy.');
  const [releaseNotes, setReleaseNotes] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Modals
  const {
    isOpen: isTemplateModalOpen,
    onOpen: onOpenTemplateModal,
    onClose: onCloseTemplateModal,
  } = useDisclosure();

  const {
    isOpen: isReleaseModalOpen,
    onOpen: onOpenReleaseModal,
    onClose: onCloseReleaseModal,
  } = useDisclosure();

  const messagesEndRef = useRef(null);
  const [isListening, setIsListening] = useState(false);

  // Web Speech API Voice Dictation
  const handleToggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({
        title: 'Voice Input Unsupported',
        description: 'Web Speech API is not supported in this browser. Please use Chrome/Edge or type directly.',
        status: 'warning',
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        toast({
          title: 'Microphone Active',
          description: 'Listening for your speech... Words will appear in the response composer.',
          status: 'info',
          duration: 2500,
        });
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setReplyText((prev) => (prev ? `${prev} ${transcript}` : transcript));
          toast({
            title: 'Speech Captured',
            description: `Transcribed: "${transcript}"`,
            status: 'success',
            duration: 2000,
          });
        }
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        const msg = event.error === 'not-allowed'
          ? 'Microphone permission was denied. Please allow microphone access in your browser.'
          : `Speech recognition error: ${event.error}`;
        toast({
          title: 'Voice Input Notice',
          description: msg,
          status: 'error',
          duration: 3500,
        });
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error('Failed starting speech recognition:', err);
      setIsListening(false);
      toast({
        title: 'Voice Input Error',
        description: err.message,
        status: 'error',
      });
    }
  };

  const handleSendDirectlyFromTemplate = async (content) => {
    setIsSending(true);
    try {
      await sendMessage(activeConversation.id, content.trim(), 'supervisor');
      toast({
        title: 'Template Message Sent',
        description: 'Sent customized template response to customer.',
        status: 'success',
        duration: 2500,
      });
    } catch (err) {
      toast({
        title: 'Send Error',
        description: err.message,
        status: 'error',
      });
    } finally {
      setIsSending(false);
    }
  };

  // Find active conversation
  const activeConversation =
    conversations.find((c) => c.id === id || c._id === id) ||
    conversations[0] ||
    null;

  useEffect(() => {
    if (activeConversation && !id) {
      navigate(`/conversation/${activeConversation.id}`, { replace: true });
    }
  }, [activeConversation, id, navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages]);

  if (!activeConversation) {
    return (
      <Box p={6}>
        <Text>Loading conversation records...</Text>
      </Box>
    );
  }

  const isIntervened = Boolean(activeConversation.humanIntervention?.occurred);
  const isResolved = activeConversation.status === 'resolved';

  // Take over intervention
  const handleTakeOver = async () => {
    try {
      await interveneInConversation(
        activeConversation.id,
        'supervisor-001',
        'Supervisor assumed direct control from AI agent'
      );
      toast({
        title: 'Takeover Successful',
        description: 'You are now in full control of this conversation.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      toast({
        title: 'Takeover Error',
        description: err.message,
        status: 'error',
      });
    }
  };

  // Return to AI
  const handleConfirmRelease = async () => {
    try {
      await releaseIntervention(activeConversation.id, releaseNotes);
      onCloseReleaseModal();
      setReleaseNotes('');
      toast({
        title: 'Control Returned to AI',
        description: 'AI agent resumed handling the customer.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      toast({
        title: 'Release Error',
        description: err.message,
        status: 'error',
      });
    }
  };

  // Send message
  const handleSendMessage = async () => {
    if (!replyText.trim()) return;
    setIsSending(true);
    try {
      await sendMessage(activeConversation.id, replyText.trim(), 'supervisor');
      setReplyText('');
      toast({
        title: 'Message Sent',
        description: 'Sent reply as human supervisor.',
        status: 'success',
        duration: 2000,
      });
    } catch (err) {
      toast({
        title: 'Send Error',
        description: err.message,
        status: 'error',
      });
    } finally {
      setIsSending(false);
    }
  };

  // Mark as Resolved
  const handleMarkResolved = async () => {
    try {
      await updateConversationStatus(activeConversation.id, 'resolved');
      toast({
        title: 'Case Resolved',
        description: 'Conversation marked as resolved.',
        status: 'success',
        duration: 3000,
      });
    } catch (err) {
      toast({
        title: 'Error updating status',
        description: err.message,
        status: 'error',
      });
    }
  };

  // Quick action from co-pilot recommendation
  const handleApplyCopilotAction = () => {
    if (activeConversation.copilotRecommendation?.suggestedReply) {
      setReplyText(activeConversation.copilotRecommendation.suggestedReply);
    } else {
      setReplyText('I have reviewed the policy guidelines and approved an expedited resolution for your case.');
    }
    toast({
      title: 'Co-pilot Recommendation Applied',
      description: 'Response drafted into the reply box for review.',
      status: 'info',
      duration: 2500,
    });
  };

  // Filter conversations for left list
  const filteredConversations = conversations.filter((c) => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return (
      c.customer?.name?.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      c.caseSummary?.toLowerCase().includes(q)
    );
  });

  return (
    <Box>
      <Flex gap={3} h={{ base: 'auto', md: 'calc(100vh - 85px)' }} direction={{ base: 'column', md: 'row' }}>
        {/* Left Column: Customer Conversations list */}
        <Box
          w={{ base: '100%', md: '250px', xl: '280px' }}
          bg="white"
          borderRadius="12px"
          border="1px solid"
          borderColor="#eef2f6"
          p={3.5}
          display="flex"
          flexDirection="column"
          shadow="xs"
        >
          <Text fontSize="13px" fontWeight="800" color="#1e153b" mb={2}>
            Customer Conversations
          </Text>

          <InputGroup size="sm" mb={3}>
            <InputLeftElement pointerEvents="none">
              <FiSearch color="#94a3b8" />
            </InputLeftElement>
            <Input
              placeholder="Search customer or case..."
              borderRadius="8px"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              bg="#f8fafc"
              borderColor="#e2e8f0"
              fontSize="xs"
            />
          </InputGroup>

          <VStack spacing={2} align="stretch" overflowY="auto" flex="1" pr={1}>
            {filteredConversations.map((c) => {
              const isSelected = c.id === activeConversation.id;
              const isItemResolved = c.status === 'resolved';
              const badgeBg = isItemResolved
                ? '#dcfce7'
                : c.alertLevel === 'high' ? '#fee2e2' :
                  c.alertLevel === 'medium' ? '#fef3c7' : '#e0f2fe';
              const badgeText = isItemResolved
                ? '#15803d'
                : c.alertLevel === 'high' ? '#dc2626' :
                  c.alertLevel === 'medium' ? '#d97706' : '#0284c7';
              const badgeLabel = isItemResolved
                ? 'Resolved'
                : c.alertLevel === 'high' ? 'Critical' :
                  c.alertLevel === 'medium' ? 'High' : 'Watch';

              return (
                <Box
                  key={c.id}
                  p={2.5}
                  borderRadius="10px"
                  border="1.5px solid"
                  borderColor={isSelected ? '#48347e' : '#edf2f7'}
                  bg={isSelected ? '#fbfaff' : 'white'}
                  cursor="pointer"
                  onClick={() => navigate(`/conversation/${c.id}`)}
                  transition="all 0.15s ease"
                  _hover={{ borderColor: '#a78bfa' }}
                >
                  <Flex justify="space-between" align="flex-start" mb={1.5}>
                    <HStack spacing={2}>
                      <Avatar
                        size="xs"
                        name={c.customer?.name}
                        bg="#edd8be"
                        color="#633917"
                        fontWeight="bold"
                      />
                      <Box>
                        <Text fontSize="12px" fontWeight="700" color="#1e293b" noOfLines={1}>
                          {c.customer?.name}
                        </Text>
                        <Text fontSize="10px" color="#64748b" noOfLines={1}>
                          {c.caseSummary || c.tags?.[0] || 'General Inquiry'}
                        </Text>
                      </Box>
                    </HStack>
                    <Text fontSize="10px" color="#94a3b8" fontFamily="monospace">
                      {c.waitTime || '09:18'}
                    </Text>
                  </Flex>

                  <Flex justify="space-between" align="center" mt={2}>
                    <Badge bg={badgeBg} color={badgeText} fontSize="10px" px={2} py={0.5} borderRadius="4px">
                      {badgeLabel}
                    </Badge>
                    {c.humanIntervention?.occurred && (
                      <Badge bg="#48347e" color="white" fontSize="9px">
                        Supervisor
                      </Badge>
                    )}
                  </Flex>
                </Box>
              );
            })}
          </VStack>
        </Box>

        {/* Center Column: Conversation Chat & Intervention Workspace */}
        <Box
          flex="1"
          bg="white"
          borderRadius="12px"
          border="1px solid"
          borderColor="#eef2f6"
          display="flex"
          flexDirection="column"
          shadow="xs"
          overflow="hidden"
        >
          {/* Conversation Header */}
          <Flex
            justify="space-between"
            align="center"
            px={4}
            py={3}
            borderBottom="1px solid"
            borderColor="#f1f5f9"
            flexWrap="wrap"
            gap={2}
          >
            <HStack spacing={3}>
              <Avatar
                size="sm"
                name={activeConversation.customer?.name}
                bg="#edd8be"
                color="#633917"
                fontWeight="bold"
              />
              <Box>
                <HStack spacing={2}>
                  <Text fontSize="14px" fontWeight="800" color="#0f172a">
                    {activeConversation.customer?.name} • Case #{activeConversation.id.replace('conv-', '')}
                  </Text>
                  <Badge
                    bg={
                      isResolved
                        ? '#dcfce7'
                        : activeConversation.alertLevel === 'high'
                        ? '#fee2e2'
                        : '#fef3c7'
                    }
                    color={
                      isResolved
                        ? '#15803d'
                        : activeConversation.alertLevel === 'high'
                        ? '#dc2626'
                        : '#d97706'
                    }
                    fontSize="10px"
                    px={2}
                    py={0.5}
                    borderRadius="4px"
                  >
                    •{' '}
                    {isResolved
                      ? 'Resolved'
                      : activeConversation.alertLevel === 'high'
                      ? 'Critical'
                      : 'High'}
                  </Badge>
                </HStack>
                <Text fontSize="11px" color="#64748b">
                  {activeConversation.queue || 'Returns'} • Web chat • EN-US • {activeConversation.customer?.tier || 'VIP tier'}
                </Text>
              </Box>
            </HStack>

            <HStack spacing={2}>
              {isIntervened ? (
                <Button
                  size="sm"
                  bg="#10b981"
                  color="white"
                  _hover={{ bg: '#059669' }}
                  leftIcon={<FiUserCheck />}
                  onClick={onOpenReleaseModal}
                  borderRadius="8px"
                >
                  Return to AI
                </Button>
              ) : (
                <Button
                  size="sm"
                  bg="#48347e"
                  color="white"
                  _hover={{ bg: '#3a276b' }}
                  onClick={handleTakeOver}
                  borderRadius="8px"
                >
                  Take over
                </Button>
              )}
            </HStack>
          </Flex>

          {/* Status Banner: Resolved or SLA Warning */}
          {isResolved ? (
            <Box bg="#ecfdf5" px={4} py={2} borderBottom="1px solid" borderColor="#a7f3d0">
              <Flex align="center" gap={2}>
                <Icon as={FiCheckCircle} color="#059669" boxSize={4} />
                <Box>
                  <Text fontSize="11px" fontWeight="700" color="#065f46">
                    Case resolved
                  </Text>
                  <Text fontSize="10px" color="#047857">
                    This conversation has been marked as resolved by the supervisor
                  </Text>
                </Box>
              </Flex>
            </Box>
          ) : (
            <Box bg="#fffbeb" px={4} py={2} borderBottom="1px solid" borderColor="#fef3c7">
              <Flex align="center" gap={2}>
                <Icon as={FiAlertTriangle} color="#d97706" boxSize={4} />
                <Box>
                  <Text fontSize="11px" fontWeight="700" color="#92400e">
                    SLA breach likely in 03:18
                  </Text>
                  <Text fontSize="10px" color="#b45309">
                    AI confidence fell after policy exception request
                  </Text>
                </Box>
              </Flex>
            </Box>
          )}

          {/* Supervisor Takeover Active Banner */}
          {isIntervened && (
            <Box bg="#efeafd" px={4} py={2} borderBottom="1px solid" borderColor="#e2d9f3">
              <Flex justify="space-between" align="center">
                <HStack spacing={2}>
                  <Icon as={FiUserCheck} color="#48347e" />
                  <Text fontSize="11px" fontWeight="700" color="#48347e">
                    Supervisor in control — AI generation is currently paused for this session
                  </Text>
                </HStack>
                <Button size="xs" variant="outline" colorScheme="purple" onClick={onOpenReleaseModal}>
                  Release back to AI
                </Button>
              </Flex>
            </Box>
          )}

          {/* Chat Message History */}
          <Box
            flex="1"
            p={4}
            overflowY="auto"
            bg="#fbfcfe"
            data-testid="message-list"
            className="message-list conversation-messages"
          >
            <VStack spacing={3} align="stretch">
              {(activeConversation.messages || []).map((msg, idx) => {
                const isCustomer = msg.sender === 'customer';
                const isSupervisor = msg.sender === 'supervisor';
                const senderLabel = isCustomer
                  ? 'CUSTOMER'
                  : isSupervisor
                  ? 'SUPERVISOR'
                  : 'AI AGENT';

                return (
                  <Flex
                    key={idx}
                    direction="column"
                    align={isCustomer ? 'flex-start' : 'flex-end'}
                  >
                    <Text fontSize="10px" fontWeight="700" color="#94a3b8" mb={1} px={1}>
                      {senderLabel} • {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '11:32'}
                    </Text>
                    <Box
                      maxW="80%"
                      p={3}
                      borderRadius="12px"
                      bg={
                        isCustomer
                          ? '#f1f5f9'
                          : isSupervisor
                          ? '#48347e'
                          : '#ebe7f7'
                      }
                      color={isSupervisor ? 'white' : '#1e293b'}
                      fontSize="13px"
                      lineHeight="1.5"
                      shadow="2xs"
                    >
                      <Text whiteSpace="pre-wrap">{msg.text}</Text>
                    </Box>
                  </Flex>
                );
              })}
              <div ref={messagesEndRef} />
            </VStack>
          </Box>

          {/* Co-pilot recommendation Card */}
          <Box p={3.5} bg="#faf8fe" borderTop="1px solid" borderColor="#eef2f6">
            <Flex justify="space-between" align="flex-start" mb={1}>
              <Box>
                <Text fontSize="12px" fontWeight="800" color="#1e153b">
                  Co-pilot recommendation
                </Text>
                <Text fontSize="10px" color="#64748b">
                  Generated from policy, customer tier, and conversation sentiment
                </Text>
              </Box>
              <Badge bg="#e6f9f0" color="#059669" fontSize="10px" px={2} py={0.5} borderRadius="full">
                • Confidence {activeConversation.copilotRecommendation?.confidence || 88}%
              </Badge>
            </Flex>

            <Text fontSize="12px" fontWeight="600" color="#334155" my={1.5}>
              {activeConversation.copilotRecommendation?.title ||
                'Approve expedited refund of ₹8,420 and waive the standard review period.'}
            </Text>

            <Text fontSize="10px" color="#64748b" mb={2.5}>
              {activeConversation.copilotRecommendation?.evidence ||
                'Evidence: return scan received • item category eligible • customer lifetime value: high'}
            </Text>

            <HStack spacing={2}>
              <Button
                size="xs"
                bg="#48347e"
                color="white"
                _hover={{ bg: '#3a276b' }}
                onClick={handleApplyCopilotAction}
                borderRadius="6px"
              >
                Approve action
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={handleApplyCopilotAction}
                borderRadius="6px"
              >
                Edit response
              </Button>
              <Button
                size="xs"
                variant="outline"
                borderRadius="6px"
                onClick={() =>
                  toast({
                    title: 'Escalated to Operations Governance',
                    description: 'Policy exception ticket CR-1842 raised.',
                    status: 'info',
                  })
                }
              >
                Escalate policy
              </Button>
            </HStack>
          </Box>

          {/* Supervisor response composer box */}
          <Box p={3.5} bg="white" borderTop="1px solid" borderColor="#e2e8f0">
            <Flex justify="space-between" align="center" mb={1.5}>
              <Text fontSize="11px" fontWeight="700" color="#475569">
                Supervisor response
              </Text>
              <Button
                size="xs"
                variant="outline"
                leftIcon={<Avatar size="2xs" name="Template" bg="#edd8be" />}
                rightIcon={<FiChevronDown />}
                onClick={onOpenTemplateModal}
                borderRadius="6px"
                fontSize="11px"
              >
                Template
              </Button>
            </Flex>

            <Textarea
              placeholder="Type supervisor response or insert from response templates..."
              rows={2}
              resize="none"
              fontSize="12px"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              mb={2}
              borderRadius="8px"
            />

            <Flex justify="space-between" align="center">
              <HStack spacing={2} align="center">
                <Text fontSize="10px" color="#94a3b8">
                  Press Enter to send reply
                </Text>
                {isListening && (
                  <Badge bg="#fee2e2" color="#dc2626" fontSize="9px" px={2} py={0.5} borderRadius="full">
                    ● Recording speech...
                  </Badge>
                )}
              </HStack>
              <HStack spacing={2}>
                <Tooltip label={isListening ? "Listening... Click to stop" : "Voice dictation (Web Speech API)"}>
                  <IconButton
                    size="sm"
                    aria-label="Voice input"
                    icon={isListening ? <FiMicOff /> : <FiMic />}
                    colorScheme={isListening ? "red" : "purple"}
                    variant={isListening ? "solid" : "outline"}
                    onClick={handleToggleVoiceInput}
                    borderRadius="8px"
                  />
                </Tooltip>
                <Button
                  size="sm"
                  bg="#48347e"
                  color="white"
                  _hover={{ bg: '#3a276b' }}
                  onClick={handleSendMessage}
                  isLoading={isSending}
                  rightIcon={<FiSend />}
                  borderRadius="8px"
                >
                  Send reply
                </Button>
              </HStack>
            </Flex>
          </Box>
        </Box>

        {/* Right Column: Customer Intelligence & Diagnostics */}
        <Box
          w={{ base: '100%', md: '260px', xl: '300px' }}
          bg="white"
          borderRadius="12px"
          border="1px solid"
          borderColor="#eef2f6"
          p={4}
          display="flex"
          flexDirection="column"
          justifyContent="space-between"
          shadow="xs"
          overflowY="auto"
        >
          <Box>
            <Text fontSize="12px" fontWeight="800" color="#1e153b" mb={3}>
              Customer intelligence
            </Text>

            <Flex align="center" gap={3} mb={4}>
              <Avatar
                size="sm"
                name={activeConversation.customer?.name}
                bg="#edd8be"
                color="#633917"
                fontWeight="bold"
              />
              <Box>
                <Text fontSize="13px" fontWeight="700" color="#0f172a">
                  {activeConversation.customer?.name} • #{activeConversation.id.replace('conv-', '')}
                </Text>
                <Text fontSize="11px" color="#64748b">
                  {activeConversation.customer?.tier || 'VIP'} • {activeConversation.customer?.tenure || '3.8 years'} • {activeConversation.customer?.location || 'Madrid'}
                </Text>
              </Box>
            </Flex>

            {/* 4-metric grid */}
            <SimpleGrid columns={2} spacing={3} mb={5}>
              <Box bg="#f8fafc" p={2.5} borderRadius="8px" border="1px solid" borderColor="#eef2f6">
                <Text fontSize="10px" color="#64748b" textTransform="uppercase" fontWeight="700">
                  Lifetime Value
                </Text>
                <Text fontSize="14px" fontWeight="800" color="#0f172a">
                  {activeConversation.customer?.lifetimeValue || '₹1.24L'}
                </Text>
              </Box>

              <Box bg="#f8fafc" p={2.5} borderRadius="8px" border="1px solid" borderColor="#eef2f6">
                <Text fontSize="10px" color="#64748b" textTransform="uppercase" fontWeight="700">
                  Orders
                </Text>
                <Text fontSize="14px" fontWeight="800" color="#0f172a">
                  {activeConversation.customer?.ordersCount || 38}
                </Text>
              </Box>

              <Box bg="#f8fafc" p={2.5} borderRadius="8px" border="1px solid" borderColor="#eef2f6">
                <Text fontSize="10px" color="#64748b" textTransform="uppercase" fontWeight="700">
                  Return Rate
                </Text>
                <Text fontSize="14px" fontWeight="800" color="#0f172a">
                  {activeConversation.customer?.returnRate || '5.2%'}
                </Text>
              </Box>

              <Box bg="#f8fafc" p={2.5} borderRadius="8px" border="1px solid" borderColor="#eef2f6">
                <Text fontSize="10px" color="#64748b" textTransform="uppercase" fontWeight="700">
                  Sentiment
                </Text>
                <Text fontSize="14px" fontWeight="800" color="#dc2626">
                  {activeConversation.customer?.sentimentScore || '-0.62'}
                </Text>
              </Box>
            </SimpleGrid>

            {/* Case Diagnostics */}
            <Text fontSize="12px" fontWeight="800" color="#1e153b" mb={1}>
              Case diagnostics
            </Text>
            <Text fontSize="10px" color="#94a3b8" mb={3}>
              Signals contributing to risk
            </Text>

            <VStack spacing={2.5} align="stretch" mb={5}>
              <Box>
                <Flex justify="space-between" fontSize="11px" mb={1}>
                  <Text color="#475569">Repeat contact</Text>
                  <Text fontWeight="700" color="#dc2626">
                    {activeConversation.diagnostics?.repeatContact || 92}%
                  </Text>
                </Flex>
                <Progress value={activeConversation.diagnostics?.repeatContact || 92} size="xs" colorScheme="red" borderRadius="full" />
              </Box>

              <Box>
                <Flex justify="space-between" fontSize="11px" mb={1}>
                  <Text color="#475569">Negative sentiment</Text>
                  <Text fontWeight="600" color="#d97706">
                    {activeConversation.diagnostics?.negativeSentiment || 78}%
                  </Text>
                </Flex>
                <Progress value={activeConversation.diagnostics?.negativeSentiment || 78} size="xs" colorScheme="orange" borderRadius="full" />
              </Box>

              <Box>
                <Flex justify="space-between" fontSize="11px" mb={1}>
                  <Text color="#475569">Policy exception</Text>
                  <Text fontWeight="600" color="#2563eb">
                    {activeConversation.diagnostics?.policyException || 66}%
                  </Text>
                </Flex>
                <Progress value={activeConversation.diagnostics?.policyException || 66} size="xs" colorScheme="blue" borderRadius="full" />
              </Box>

              <Box>
                <Flex justify="space-between" fontSize="11px" mb={1}>
                  <Text color="#475569">Churn propensity</Text>
                  <Text fontWeight="600" color="#7c3aed">
                    {activeConversation.diagnostics?.churnPropensity || 58}%
                  </Text>
                </Flex>
                <Progress value={activeConversation.diagnostics?.churnPropensity || 58} size="xs" colorScheme="purple" borderRadius="full" />
              </Box>
            </VStack>

            {/* Feedback Notes */}
            <Text fontSize="11px" fontWeight="700" color="#475569" mb={1.5}>
              Feedback Notes
            </Text>
            <Textarea
              bg="#fef9c3"
              border="1px solid"
              borderColor="#fde047"
              color="#713f12"
              fontSize="12px"
              rows={4}
              value={feedbackNotes}
              onChange={(e) => setFeedbackNotes(e.target.value)}
              placeholder="Write feedback notes for this case..."
              mb={4}
              borderRadius="8px"
            />
          </Box>

          <Button
            bg={isResolved ? '#10b981' : '#48347e'}
            color="white"
            _hover={{ bg: isResolved ? '#10b981' : '#3a276b' }}
            w="full"
            borderRadius="8px"
            leftIcon={isResolved ? <FiCheckCircle /> : undefined}
            isDisabled={isResolved}
            _disabled={{ opacity: 0.9, cursor: 'default', bg: '#10b981' }}
            onClick={handleMarkResolved}
          >
            {isResolved ? 'Case Resolved' : 'Mark as Resolved'}
          </Button>
        </Box>
      </Flex>

      {/* Template Usage Modal */}
      <TemplateUsageModal
        isOpen={isTemplateModalOpen}
        onClose={onCloseTemplateModal}
        onSelectTemplate={(text) => setReplyText(text)}
        onSendDirectly={handleSendDirectlyFromTemplate}
        activeCustomer={activeConversation.customer}
      />

      {/* Return to AI Modal */}
      <Modal isOpen={isReleaseModalOpen} onClose={onCloseReleaseModal} isCentered>
        <ModalOverlay bg="blackAlpha.600" />
        <ModalContent borderRadius="12px">
          <ModalHeader fontSize="md" fontWeight="800">
            Return Control to AI Agent
          </ModalHeader>
          <ModalBody>
            <Text fontSize="xs" color="#64748b" mb={3}>
              Provide guidance or resolution summary notes for the AI agent before relinquishing control.
            </Text>
            <Textarea
              placeholder="E.g. Approved ₹8,420 refund override. Agent may continue standard wrap-up."
              value={releaseNotes}
              onChange={(e) => setReleaseNotes(e.target.value)}
              rows={4}
              fontSize="xs"
              borderRadius="8px"
            />
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="outline" mr={2} onClick={onCloseReleaseModal}>
              Cancel
            </Button>
            <Button size="sm" bg="#10b981" color="white" _hover={{ bg: '#059669' }} onClick={handleConfirmRelease}>
              Confirm & Return to AI
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ConversationView;
