// src/pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Flex,
  Heading,
  Text,
  SimpleGrid,
  Button,
  Badge,
  Select,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Progress,
  HStack,
  VStack,
  useToast,
} from '@chakra-ui/react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
} from 'recharts';
import {
  FiExternalLink,
  FiDownload,
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { API_URL } from '../api';

const volumeChartData = [
  { time: '11:00', live: 380, slaExposure: 160 },
  { time: '11:05', live: 460, slaExposure: 210 },
  { time: '11:10', live: 440, slaExposure: 280 },
  { time: '11:15', live: 620, slaExposure: 340 },
  { time: '11:20', live: 580, slaExposure: 390 },
  { time: '11:25', live: 720, slaExposure: 360 },
  { time: '11:30', live: 680, slaExposure: 420 },
  { time: '11:35', live: 890, slaExposure: 470 },
  { time: '11:40', live: 820, slaExposure: 560 },
  { time: '11:45', live: 980, slaExposure: 510 },
];

const Dashboard = () => {
  const { conversations, overviewAnalytics } = useAppData();
  const [liveAnalytics, setLiveAnalytics] = useState(overviewAnalytics);
  const [streamStatus, setStreamStatus] = useState('SSE Live (2s)');
  const [selectedQueue, setSelectedQueue] = useState('all');
  const [selectedSort, setSelectedSort] = useState('risk');
  const [timeFilter, setTimeFilter] = useState('30m');
  const [regionFilter, setRegionFilter] = useState('all');
  const navigate = useNavigate();
  const toast = useToast();

  // Sync initial overview analytics
  useEffect(() => {
    if (overviewAnalytics) {
      setLiveAnalytics((prev) => prev || overviewAnalytics);
    }
  }, [overviewAnalytics]);

  // Connect to SSE stream (/api/analytics/stream) with EventSource, 2-sec updates & polling fallback
  useEffect(() => {
    let eventSource = null;
    let fallbackTimer = null;
    let isMounted = true;

    const startFallback = () => {
      if (!isMounted) return;
      setStreamStatus('Polling (2s)');
      fallbackTimer = setInterval(async () => {
        try {
          const res = await fetch(`${API_URL}/api/analytics/overview`);
          if (res.ok && isMounted) {
            const data = await res.json();
            setLiveAnalytics(data);
          }
        } catch (e) {
          console.warn('Analytics polling error:', e);
        }
      }, 2000);
    };

    if (typeof EventSource !== 'undefined') {
      try {
        eventSource = new EventSource(`${API_URL}/api/analytics/stream`);

        eventSource.onopen = () => {
          if (isMounted) setStreamStatus('SSE Live (2s)');
        };

        eventSource.onmessage = (event) => {
          if (!isMounted) return;
          try {
            const data = JSON.parse(event.data);
            setLiveAnalytics(data);
          } catch (e) {
            console.error('Failed to parse SSE analytics data:', e);
          }
        };

        eventSource.onerror = (err) => {
          console.warn('SSE stream error, switching to polling fallback:', err);
          if (eventSource) {
            eventSource.close();
            eventSource = null;
          }
          if (isMounted && !fallbackTimer) {
            startFallback();
          }
        };
      } catch (e) {
        console.warn('Failed initializing EventSource, using polling fallback:', e);
        startFallback();
      }
    } else {
      startFallback();
    }

    return () => {
      isMounted = false;
      if (eventSource) eventSource.close();
      if (fallbackTimer) clearInterval(fallbackTimer);
    };
  }, []);

  const handleExport = () => {
    toast({
      title: 'Report Generated',
      description: 'Supervisor shift summary report exported as CSV.',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });
  };

  // Filter conversations for the priority table
  let displayConversations = [...conversations];
  if (selectedQueue !== 'all') {
    displayConversations = displayConversations.filter(
      c => c.queue?.toLowerCase() === selectedQueue.toLowerCase()
    );
  }

  // Sort
  if (selectedSort === 'risk') {
    displayConversations.sort((a, b) => (b.riskScore || 0) - (a.riskScore || 0));
  } else if (selectedSort === 'wait') {
    displayConversations.sort((a, b) => (b.waitTime || '').localeCompare(a.waitTime || ''));
  }

  return (
    <Box>
      {/* Top Header Row */}
      <Flex justify="space-between" align={{ base: 'flex-start', md: 'center' }} direction={{ base: 'column', md: 'row' }} mb={5} gap={3}>
        <Box>
          <HStack spacing={2.5} align="center">
            <Heading size="md" color="#1e153b" fontWeight="800">
              Dashboard
            </Heading>
            <Badge bg="#e6f9f0" color="#059669" fontSize="10px" px={2} py={0.5} borderRadius="full" display="inline-flex" alignItems="center" gap={1}>
              <Box w={1.5} h={1.5} borderRadius="full" bg="#059669" />
              {streamStatus}
            </Badge>
          </HStack>
          <Text fontSize="xs" color="#64748b" mt={0.5}>
            Live supervision across 24 queues, 8 regions, and 42 AI agents
          </Text>
        </Box>

        <Flex align="center" gap={2} flexWrap="wrap">
          <Select
            size="sm"
            w="120px"
            bg="white"
            borderRadius="8px"
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            borderColor="#e2e8f0"
          >
            <option value="30m">Last 30 min</option>
            <option value="1h">Last 1 hour</option>
            <option value="today">Today</option>
          </Select>

          <Select
            size="sm"
            w="120px"
            bg="white"
            borderRadius="8px"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            borderColor="#e2e8f0"
          >
            <option value="all">All regions</option>
            <option value="na">North America</option>
            <option value="eu">Europe</option>
            <option value="apac">APAC</option>
          </Select>

          <Button
            size="sm"
            leftIcon={<FiDownload />}
            bg="#48347e"
            color="white"
            _hover={{ bg: '#3a276b' }}
            onClick={handleExport}
            borderRadius="8px"
          >
            Export report
          </Button>
        </Flex>
      </Flex>

      {/* 5 KPI Stat Cards in a row */}
      <SimpleGrid columns={{ base: 2, sm: 3, md: 5 }} spacing={{ base: 2, md: 3 }} mb={5}>
        {/* Active Load */}
        <Box bg="white" p={{ base: 3, md: 4 }} borderRadius="12px" border="1px solid" borderColor="#eef2f6" shadow="xs">
          <Flex justify="space-between" align="center" mb={1}>
            <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.05em">
              Active Load
            </Text>
            <Badge bg="#e6f9f0" color="#059669" fontSize="10px" px={1.5} py={0.5} borderRadius="4px">
              +8.2%
            </Badge>
          </Flex>
          <Text fontSize={{ base: '20px', md: '24px' }} fontWeight="800" color="#0f172a">
            {liveAnalytics?.metrics?.activeLoad || overviewAnalytics?.metrics?.activeLoad || '1,287'}
          </Text>
        </Box>

        {/* SLA at Risk */}
        <Box bg="white" p={{ base: 3, md: 4 }} borderRadius="12px" border="1px solid" borderColor="#eef2f6" shadow="xs">
          <Flex justify="space-between" align="center" mb={1}>
            <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.05em">
              SLA at Risk
            </Text>
            <Badge bg="#fee2e2" color="#dc2626" fontSize="10px" px={1.5} py={0.5} borderRadius="4px">
              +12
            </Badge>
          </Flex>
          <Text fontSize={{ base: '20px', md: '24px' }} fontWeight="800" color="#0f172a">
            {liveAnalytics?.metrics?.slaAtRisk || overviewAnalytics?.metrics?.slaAtRisk || '15'}
          </Text>
        </Box>

        {/* AI Containment */}
        <Box bg="white" p={{ base: 3, md: 4 }} borderRadius="12px" border="1px solid" borderColor="#eef2f6" shadow="xs">
          <Flex justify="space-between" align="center" mb={1}>
            <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.05em">
              AI Containment
            </Text>
            <Badge bg="#e6f9f0" color="#059669" fontSize="10px" px={1.5} py={0.5} borderRadius="4px">
              +4.1%
            </Badge>
          </Flex>
          <Text fontSize={{ base: '20px', md: '24px' }} fontWeight="800" color="#0f172a">
            {liveAnalytics?.metrics?.aiContainment || overviewAnalytics?.metrics?.aiContainment || '73.4%'}
          </Text>
        </Box>

        {/* Avg Handle Time */}
        <Box bg="white" p={{ base: 3, md: 4 }} borderRadius="12px" border="1px solid" borderColor="#eef2f6" shadow="xs">
          <Flex justify="space-between" align="center" mb={1}>
            <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.05em">
              Avg. Handle Time
            </Text>
            <Badge bg="#e6f9f0" color="#059669" fontSize="10px" px={1.5} py={0.5} borderRadius="4px">
              -0:42
            </Badge>
          </Flex>
          <Text fontSize={{ base: '20px', md: '24px' }} fontWeight="800" color="#0f172a">
            {liveAnalytics?.metrics?.avgHandleTime || overviewAnalytics?.metrics?.avgHandleTime || '06:18'}
          </Text>
        </Box>

        {/* CSAT */}
        <Box bg="white" p={{ base: 3, md: 4 }} borderRadius="12px" border="1px solid" borderColor="#eef2f6" shadow="xs">
          <Flex justify="space-between" align="center" mb={1}>
            <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.05em">
              CSAT
            </Text>
            <Badge bg="#e6f9f0" color="#059669" fontSize="10px" px={1.5} py={0.5} borderRadius="4px">
              +0.6
            </Badge>
          </Flex>
          <Text fontSize={{ base: '20px', md: '24px' }} fontWeight="800" color="#0f172a">
            {liveAnalytics?.metrics?.csat || overviewAnalytics?.metrics?.csat || '8.5'}
          </Text>
        </Box>
      </SimpleGrid>

      {/* Row 2: Charts, Queue Health, Critical Signals */}
      <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={4} mb={5}>
        {/* Volume & SLA exposure Chart */}
        <Box
          gridColumn={{ lg: 'span 6' }}
          bg="white"
          p={4}
          borderRadius="12px"
          border="1px solid"
          borderColor="#eef2f6"
          shadow="xs"
        >
          <Heading size="xs" fontWeight="700" color="#1e293b" mb={0.5}>
            Conversation volume & SLA exposure
          </Heading>
          <Text fontSize="11px" color="#94a3b8" mb={3}>
            Live vs forecast • 5-minute resolution
          </Text>

          <Box h="180px">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={volumeChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <RechartsTooltip />
                <Line type="monotone" dataKey="live" stroke="#50378f" strokeWidth={3} dot={false} />
                <Line type="monotone" dataKey="slaExposure" stroke="#d97706" strokeWidth={2} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Box>

          <Flex gap={3} mt={2}>
            <HStack bg="#f3effc" px={2.5} py={1} borderRadius="6px" spacing={1.5}>
              <Box w={2} h={2} borderRadius="full" bg="#50378f" />
              <Text fontSize="11px" fontWeight="600" color="#50378f">
                Live
              </Text>
            </HStack>
            <HStack bg="#fef8ee" px={2.5} py={1} borderRadius="6px" spacing={1.5}>
              <Box w={2} h={2} borderRadius="full" bg="#d97706" />
              <Text fontSize="11px" fontWeight="600" color="#d97706">
                SLA exposure
              </Text>
            </HStack>
          </Flex>
        </Box>

        {/* Queue health */}
        <Box
          gridColumn={{ lg: 'span 3' }}
          bg="white"
          p={4}
          borderRadius="12px"
          border="1px solid"
          borderColor="#eef2f6"
          shadow="xs"
        >
          <Heading size="xs" fontWeight="700" color="#1e293b" mb={0.5}>
            Queue health
          </Heading>
          <Text fontSize="11px" color="#94a3b8" mb={4}>
            Prioritized by breach probability
          </Text>

          <VStack spacing={3.5} align="stretch">
            <Box>
              <Flex justify="space-between" fontSize="12px" mb={1}>
                <Text fontWeight="600" color="#334155">Returns & refunds</Text>
                <Text fontWeight="700" color="#dc2626">92%</Text>
              </Flex>
              <Progress value={92} size="xs" colorScheme="red" borderRadius="full" />
            </Box>

            <Box>
              <Flex justify="space-between" fontSize="12px" mb={1}>
                <Text fontWeight="600" color="#334155">Order tracking</Text>
                <Text fontWeight="600" color="#d97706">(Watch) 76%</Text>
              </Flex>
              <Progress value={76} size="xs" colorScheme="orange" borderRadius="full" />
            </Box>

            <Box>
              <Flex justify="space-between" fontSize="12px" mb={1}>
                <Text fontWeight="600" color="#334155">Product support</Text>
                <Text fontWeight="600" color="#2563eb">(Watch) 61%</Text>
              </Flex>
              <Progress value={61} size="xs" colorScheme="blue" borderRadius="full" />
            </Box>

            <Box>
              <Flex justify="space-between" fontSize="12px" mb={1}>
                <Text fontWeight="600" color="#334155">Account access</Text>
                <Text fontWeight="600" color="#16a34a">(Healthy) 34%</Text>
              </Flex>
              <Progress value={34} size="xs" colorScheme="green" borderRadius="full" />
            </Box>
          </VStack>
        </Box>

        {/* Critical signals */}
        <Box
          gridColumn={{ lg: 'span 3' }}
          bg="white"
          p={4}
          borderRadius="12px"
          border="1px solid"
          borderColor="#eef2f6"
          shadow="xs"
        >
          <Heading size="xs" fontWeight="700" color="#1e293b" mb={0.5}>
            Critical signals
          </Heading>
          <Text fontSize="11px" color="#94a3b8" mb={3}>
            Needs supervisor action
          </Text>

          <VStack spacing={2.5} align="stretch">
            <Box bg="#fff1f2" p={2.5} borderRadius="8px" border="1px solid" borderColor="#fee2e2">
              <HStack align="center" spacing={2}>
                <Box w={2} h={2} borderRadius="full" bg="#e11d48" />
                <Text fontSize="12px" fontWeight="700" color="#9f1239">
                  SLA breach cluster
                </Text>
              </HStack>
              <Text fontSize="11px" color="#64748b" mt={0.5} ml={4}>
                Returns queue • 9 conversations
              </Text>
            </Box>

            <Box bg="#fffbeb" p={2.5} borderRadius="8px" border="1px solid" borderColor="#fef3c7">
              <HStack align="center" spacing={2}>
                <Box w={2} h={2} borderRadius="full" bg="#d97706" />
                <Text fontSize="12px" fontWeight="700" color="#92400e">
                  Sentiment anomaly
                </Text>
              </HStack>
              <Text fontSize="11px" color="#64748b" mt={0.5} ml={4}>
                North America • -18% in 10 min
              </Text>
            </Box>

            <Box bg="#fff7ed" p={2.5} borderRadius="8px" border="1px solid" borderColor="#ffedd5">
              <HStack align="center" spacing={2}>
                <Box w={2} h={2} borderRadius="full" bg="#ea580c" />
                <Text fontSize="12px" fontWeight="700" color="#9a3412">
                  Agent degradation
                </Text>
              </HStack>
              <Text fontSize="11px" color="#64748b" mt={0.5} ml={4}>
                CSR Agent v4.2 • Fallback rate 24%
              </Text>
            </Box>
          </VStack>
        </Box>
      </SimpleGrid>

      {/* Row 3: Priority Conversation Queue & Live Supervisor Feed */}
      <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={4}>
        {/* Priority conversation queue */}
        <Box
          gridColumn={{ lg: 'span 8' }}
          bg="white"
          p={4}
          borderRadius="12px"
          border="1px solid"
          borderColor="#eef2f6"
          shadow="xs"
          role="table"
          data-testid="conversation-list"
        >
          <Flex justify="space-between" align="center" mb={3} flexWrap="wrap" gap={2}>
            <Box>
              <Heading size="xs" fontWeight="700" color="#1e293b">
                Priority conversation queue
              </Heading>
              <Text fontSize="11px" color="#94a3b8">
                AI-ranked by urgency, value, and breach risk
              </Text>
            </Box>

            <HStack spacing={2}>
              <Select
                size="xs"
                w="110px"
                borderRadius="6px"
                value={selectedQueue}
                onChange={(e) => setSelectedQueue(e.target.value)}
              >
                <option value="all">All queues</option>
                <option value="refund">Refund</option>
                <option value="account">Account</option>
                <option value="delivery">Delivery</option>
                <option value="product">Product</option>
                <option value="billing">Billing</option>
              </Select>

              <Select
                size="xs"
                w="100px"
                borderRadius="6px"
                value={selectedSort}
                onChange={(e) => setSelectedSort(e.target.value)}
              >
                <option value="risk">Sort: risk</option>
                <option value="wait">Sort: wait</option>
              </Select>

              <Button
                size="xs"
                variant="ghost"
                p={1}
                onClick={() => navigate('/conversation/conv-84291')}
                aria-label="Expand queue"
              >
                <FiExternalLink />
              </Button>
            </HStack>
          </Flex>

          <Box overflowX="auto">
            <Table variant="simple" size="sm">
              <Thead bg="#f8fafc">
                <Tr>
                  <Th fontSize="10px" color="#64748b" textTransform="uppercase">Customer / Case</Th>
                  <Th fontSize="10px" color="#64748b" textTransform="uppercase">Queue</Th>
                  <Th fontSize="10px" color="#64748b" textTransform="uppercase">AI Owner</Th>
                  <Th fontSize="10px" color="#64748b" textTransform="uppercase">Risk</Th>
                  <Th fontSize="10px" color="#64748b" textTransform="uppercase">Wait</Th>
                  <Th fontSize="10px" color="#64748b" textTransform="uppercase">Recommended Action</Th>
                </Tr>
              </Thead>
              <Tbody>
                {displayConversations.map((conv) => {
                  const isConvResolved = conv.status === 'resolved';
                  const riskColor = isConvResolved
                    ? '#dcfce7'
                    : conv.riskScore >= 90 ? '#fee2e2' :
                      conv.riskScore >= 75 ? '#ffedd5' :
                      conv.riskScore >= 60 ? '#fef9c3' : '#dcfce7';
                  const riskTextColor = isConvResolved
                    ? '#15803d'
                    : conv.riskScore >= 90 ? '#b91c1c' :
                      conv.riskScore >= 75 ? '#c2410c' :
                      conv.riskScore >= 60 ? '#854d0e' : '#15803d';

                  return (
                    <Tr
                      key={conv.id}
                      _hover={{ bg: '#f8fafc', cursor: 'pointer' }}
                      onClick={() => navigate(`/conversation/${conv.id}`)}
                    >
                      <Td fontWeight="600" fontSize="12px" color="#1e293b">
                        {conv.customer?.name} - #{conv.id.replace('conv-', '')}
                      </Td>
                      <Td fontSize="12px" color="#64748b">
                        {conv.queue || 'General'}
                      </Td>
                      <Td fontSize="12px" color="#64748b">
                        {conv.agent?.name || 'CSR Agent'}
                      </Td>
                      <Td>
                        <Badge bg={riskColor} color={riskTextColor} borderRadius="4px" px={2} py={0.5} fontSize="11px" fontWeight="700">
                          {isConvResolved ? 'Resolved' : (conv.riskScore || 50)}
                        </Badge>
                      </Td>
                      <Td fontSize="12px" color="#64748b" fontFamily="monospace">
                        {conv.waitTime || '05:00'}
                      </Td>
                      <Td>
                        <Button
                          size="xs"
                          variant={isConvResolved ? 'subtle' : conv.recommendedAction === 'Take over' ? 'solid' : 'ghost'}
                          colorScheme={isConvResolved ? 'green' : conv.recommendedAction === 'Take over' ? 'purple' : 'gray'}
                          color={isConvResolved ? '#15803d' : conv.recommendedAction === 'Take over' ? 'white' : '#475569'}
                          bg={isConvResolved ? '#dcfce7' : conv.recommendedAction === 'Take over' ? '#48347e' : 'transparent'}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/conversation/${conv.id}`);
                          }}
                          fontSize="11px"
                        >
                          {isConvResolved ? 'Resolved' : (conv.recommendedAction || 'View')}
                        </Button>
                      </Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </Table>
          </Box>
        </Box>

        {/* Live supervisor feed */}
        <Box
          gridColumn={{ lg: 'span 4' }}
          bg="white"
          p={4}
          borderRadius="12px"
          border="1px solid"
          borderColor="#eef2f6"
          shadow="xs"
        >
          <Flex justify="space-between" align="center" mb={1}>
            <Heading size="xs" fontWeight="700" color="#1e293b">
              Live supervisor feed
            </Heading>
            <Badge bg="#e6f9f0" color="#059669" fontSize="10px" px={2} py={0.5} borderRadius="full">
              • Auto-refresh
            </Badge>
          </Flex>
          <Text fontSize="11px" color="#94a3b8" mb={4}>
            Decisions, handoffs, and model events
          </Text>

          <VStack spacing={3.5} align="stretch">
            {(overviewAnalytics?.liveSupervisorFeed || [
              { id: "feed-1", time: "11:42:18", event: "Takeover approved", details: "Elena V. • by Neha P.", type: "takeover" },
              { id: "feed-2", time: "11:41:53", event: "Knowledge fallback", details: "CSR-Returns • policy gap", type: "fallback" },
              { id: "feed-3", time: "11:40:26", event: "SLA alert raised", details: "Returns • 9 conversations", type: "alert" },
              { id: "feed-4", time: "11:39:11", event: "Template inserted", details: "Refund delay v3 • Marcus L.", type: "template" },
              { id: "feed-5", time: "11:37:45", event: "Agent version routed", details: "CSR-Tech v4.3 • 20% traffic", type: "routing" },
              { id: "feed-6", time: "11:35:09", event: "QA sample flagged", details: "Low empathy score • #84211", type: "qa" }
            ]).map((item) => (
              <Flex key={item.id} align="flex-start" gap={3}>
                <Box
                  w={2.5}
                  h={2.5}
                  borderRadius="full"
                  bg={
                    item.type === 'takeover' || item.type === 'alert' ? '#dc2626' :
                    item.type === 'fallback' ? '#d97706' : '#583a99'
                  }
                  mt={1}
                />
                <Box flex="1">
                  <Flex justify="space-between" align="baseline">
                    <Text fontSize="12px" fontWeight="700" color="#1e293b">
                      {item.event}
                    </Text>
                    <Text fontSize="10px" color="#94a3b8" fontFamily="monospace">
                      {item.time}
                    </Text>
                  </Flex>
                  <Text fontSize="11px" color="#64748b">
                    {item.details}
                  </Text>
                </Box>
              </Flex>
            ))}
          </VStack>
        </Box>
      </SimpleGrid>
    </Box>
  );
};

export default Dashboard;
