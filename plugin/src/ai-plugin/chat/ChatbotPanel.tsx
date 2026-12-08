import { PageContext } from '@hawtio/react/ui'
import { AIMessage } from '@langchain/core/messages'
import Chatbot, { ChatbotDisplayMode } from '@patternfly/chatbot/dist/dynamic/Chatbot'
import ChatbotContent from '@patternfly/chatbot/dist/dynamic/ChatbotContent'
import ChatbotConversationHistoryNav, {
  Conversation,
} from '@patternfly/chatbot/dist/dynamic/ChatbotConversationHistoryNav'
import ChatbotFooter, { ChatbotFootnote } from '@patternfly/chatbot/dist/dynamic/ChatbotFooter'
import ChatbotHeader, {
  ChatbotHeaderActions,
  ChatbotHeaderCloseButton,
  ChatbotHeaderMain,
  ChatbotHeaderMenu,
  ChatbotHeaderTitle,
} from '@patternfly/chatbot/dist/dynamic/ChatbotHeader'
import ChatbotWelcomePrompt, { WelcomePrompt } from '@patternfly/chatbot/dist/dynamic/ChatbotWelcomePrompt'
import Message, { MessageProps } from '@patternfly/chatbot/dist/dynamic/Message'
import MessageBar from '@patternfly/chatbot/dist/dynamic/MessageBar'
import MessageBox from '@patternfly/chatbot/dist/dynamic/MessageBox'
import { Content, Label } from '@patternfly/react-core'
import React, { Dispatch, useContext, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { aiService } from '../common/ai-service'
import { pluginName as preferencesId } from '../common/globals'
import { ChatbotContext } from './context'
import { log } from './globals'
import { ThinkInfo } from './ThinkInfo'
import { ToolCallsApprove } from './ToolCallsApprove'
import { ToolCallsInfo } from './ToolCallsInfo'

/**
 * Returns a function that sends a user message to the AI and updates the conversation.
 * Shared by the message bar and the welcome prompt cards.
 */
function useSendMessage(): (message: string) => Promise<void> {
  const { username } = useContext(PageContext)
  const { messages, setAnnouncement, setIsSendButtonDisabled, updateConversations } = useContext(ChatbotContext)
  const messagesRef = useRef(messages)

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  return async (message: string) => {
    if (!message.trim()) {
      return
    }
    log.debug('Send', messagesRef.current)

    setIsSendButtonDisabled(true)
    const newMessages: MessageProps[] = []
    newMessages.push(...messagesRef.current)
    newMessages.push(aiService.createUserMessage(username, message))
    newMessages.push(aiService.createLoadingBotMessage())
    updateConversations(newMessages)
    // make announcement to assistive devices that new messages have been added
    setAnnouncement(`Message from User: ${message}. Message from Bot is loading.`)
    log.debug('handleSend - new messages:', newMessages)

    const dialogId = newMessages[0]!.id!
    const loadedMessages: MessageProps[] = [...newMessages]

    const onMessage = (intermediateAnswer: AIMessage) => {
      // Remove loading, insert intermediate tool-calls message, re-add loading
      loadedMessages.pop()
      loadedMessages.push(aiService.toBotMessage(intermediateAnswer, true, ThinkInfo, ToolCallsInfo, ToolCallsApprove))
      loadedMessages.push(aiService.createLoadingBotMessage())
      updateConversations([...loadedMessages])
    }

    const answer = await (newMessages.length === 2
      ? aiService.newChat(dialogId, { message }, onMessage)
      : aiService.chat(dialogId, message, onMessage))
    log.debug('handleSend - loaded messages:', loadedMessages)
    // Remove the loading message, replace with the final bot message
    loadedMessages.pop()
    const botMessage = aiService.toBotMessage(answer, false, ThinkInfo, ToolCallsInfo, ToolCallsApprove)
    loadedMessages.push(botMessage)
    updateConversations([...loadedMessages])
    setAnnouncement(`Message from Bot: ${answer}`)
    // Keep send button disabled if waiting for user to approve/reject tool calls
    if (!aiService.hasToolCalls(answer)) {
      setIsSendButtonDisabled(false)
    }
  }
}

export const ChatbotPanel: React.FC<{
  title: string
  displayMode: ChatbotDisplayMode
}> = ({ title, displayMode }) => {
  const { setMessages, dialogs, conversations } = useContext(ChatbotContext)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [filteredConversations, setFilteredConversations] = useState<Conversation[]>(conversations)

  const onSelectItemInHistory = (selected: string) => {
    log.debug('Selected conversation with ID:', selected)
    const dialog = dialogs.find(c => c.id === selected)
    if (dialog) {
      setMessages(dialog.messages)
      setIsDrawerOpen(false)
    }
  }

  const handleSearchTextChange = (value: string) => {
    if (value.trim() === '') {
      setFilteredConversations(conversations)
      return
    }

    const filtered = conversations.filter(c => c.text.toLowerCase().includes(value.toLowerCase()))
    log.debug('Filtered conversations:', filtered)
    setFilteredConversations(filtered)
  }

  const chatbotContent = (
    <>
      <ChatbotPanelHeader
        isDrawerOpen={isDrawerOpen}
        setIsDrawerOpen={setIsDrawerOpen}
        title={title}
        hasCloseButton={displayMode !== ChatbotDisplayMode.embedded}
      />
      <ChatbotPanelContent />
      <ChatbotPanelFooter />
    </>
  )

  return (
    <Chatbot isCompact displayMode={displayMode}>
      <ChatbotConversationHistoryNav
        isCompact
        drawerPanelContentProps={{ isResizable: true, minSize: '200px' }}
        displayMode={displayMode}
        onDrawerToggle={() => {
          setIsDrawerOpen(!isDrawerOpen)
          setFilteredConversations(conversations)
        }}
        isDrawerOpen={isDrawerOpen}
        setIsDrawerOpen={setIsDrawerOpen}
        onSelectActiveItem={(_e, selectedItem) => onSelectItemInHistory(String(selectedItem))}
        conversations={[...filteredConversations].reverse()}
        onNewChat={() => {
          setIsDrawerOpen(false)
          setFilteredConversations(conversations)
          setMessages([])
        }}
        handleTextInputChange={handleSearchTextChange}
        drawerContent={chatbotContent}
      />
    </Chatbot>
  )
}

const ChatbotPanelHeader: React.FC<{
  isDrawerOpen: boolean
  setIsDrawerOpen: Dispatch<React.SetStateAction<boolean>>
  title: string
  hasCloseButton: boolean
}> = ({ isDrawerOpen, setIsDrawerOpen, title, hasCloseButton }) => {
  const { setIsChatbotOpen } = useContext(ChatbotContext)
  const modelName = aiService.getModel()?.name
  const { search } = useLocation()

  return (
    <ChatbotHeader>
      <ChatbotHeaderMain>
        <ChatbotHeaderMenu aria-expanded={isDrawerOpen} onMenuToggle={() => setIsDrawerOpen(!isDrawerOpen)} />
        <ChatbotHeaderTitle>
          <Content component='h2'>{title}</Content>
        </ChatbotHeaderTitle>
      </ChatbotHeaderMain>
      <ChatbotHeaderActions>
        {modelName && (
          <Label
            variant='outline'
            isClickable
            render={({ className, content, componentRef }) => (
              <Link
                to={{ pathname: `/preferences/${preferencesId}`, search }}
                className={className}
                ref={componentRef as React.Ref<HTMLAnchorElement>}
                title='Change the AI model in Preferences'
              >
                {content}
              </Link>
            )}
          >
            {modelName}
          </Label>
        )}
        {hasCloseButton && <ChatbotHeaderCloseButton onClick={() => setIsChatbotOpen(false)} />}
      </ChatbotHeaderActions>
    </ChatbotHeader>
  )
}

const WELCOME_PROMPTS: WelcomePrompt[] = [
  {
    title: 'Health check',
    message:
      'Check the overall health of this JVM (heap, GC, threads, CPU, uptime) and report any concerns. Do not modify anything.',
  },
  {
    title: 'Memory and GC',
    message: 'Analyze the heap usage and garbage collection activity. Is there any sign of memory pressure or a leak?',
  },
  {
    title: 'Threads and deadlocks',
    message: 'Check the thread count and peak, and detect any deadlocked threads.',
  },
  {
    title: 'Application anomalies',
    message:
      'Look at the application-specific MBeans (e.g. Camel, ActiveMQ, Tomcat) and point out signs of trouble such as failures, queue backlogs, or exhausted pools.',
  },
]

const ChatbotPanelContent: React.FC = () => {
  const { messages, announcement, isSendButtonDisabled } = useContext(ChatbotContext)
  const { username } = useContext(PageContext)
  const sendMessage = useSendMessage()
  const scrollToBottomRef = useRef<HTMLDivElement>(null)

  const welcomeTitle = `Hello, ${username}!`
  const welcomeDescription = 'How can I help you manage or diagnose your Java application?'
  const welcomePrompts = WELCOME_PROMPTS.map(({ title, message }) => ({
    title,
    message,
    onClick: () => {
      // Same guard as the send button: do not start a new request while one is in progress
      if (!isSendButtonDisabled && message) {
        sendMessage(message)
      }
    },
  }))

  useEffect(() => {
    if (messages.length > 2) {
      scrollToBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  return (
    <ChatbotContent>
      <MessageBox announcement={announcement}>
        {messages.length === 0 && (
          <ChatbotWelcomePrompt
            isCompact
            title={welcomeTitle}
            description={welcomeDescription}
            prompts={welcomePrompts}
          />
        )}
        {messages.map((message, index) => (
          <React.Fragment key={message.id}>
            {index === messages.length - 1 && <div ref={scrollToBottomRef} />}
            <Message key={message.id} {...message} />
          </React.Fragment>
        ))}
      </MessageBox>
    </ChatbotContent>
  )
}

const ChatbotPanelFooter: React.FC = () => {
  const { isSendButtonDisabled } = useContext(ChatbotContext)
  const sendMessage = useSendMessage()

  return (
    <ChatbotFooter>
      <MessageBar
        onSendMessage={m => sendMessage(String(m))}
        hasAttachButton={false}
        isSendButtonDisabled={isSendButtonDisabled}
      />
      <ChatbotFootnote label='AI may be inaccurate. Please verify important information.' />
    </ChatbotFooter>
  )
}
