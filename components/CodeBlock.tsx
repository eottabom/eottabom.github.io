import { Children, isValidElement, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

function getLanguage(children: React.ReactNode): string {
  const codeEl = Children.toArray(children)[0];
  if (isValidElement<{ className?: string }>(codeEl) && typeof codeEl.props.className === 'string') {
    const match = codeEl.props.className.match(/language-(\w+)/);
    if (match) return match[1];
  }
  return '';
}

export default function CodeBlock(props: any) {
  const [copied, setCopied] = useState(false);
  // 문법 강조(rehype-prism-plus)가 코드를 span 요소로 쪼개 두므로, children 대신 화면에 그려진 글자를 읽어 복사한다.
  const preRef = useRef<HTMLPreElement>(null);
  const language = getLanguage(props.children);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(preRef.current?.textContent ?? '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      console.error('코드 복사 실패:', e);
    }
  };

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-block-lang">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="code-block-copy"
          aria-label={copied ? '복사됨' : '코드 복사'}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
        </button>
      </div>
      <pre ref={preRef} {...props} />
    </div>
  );
}
