import { useEffect, useMemo, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import type {
  ContributionItem,
  FaqItem,
  GetInvolvedContactSectionContent,
  GetInvolvedContributionsSectionContent,
  GetInvolvedHeroSectionContent,
  GetInvolvedVoicesSectionContent,
} from '@jhnayak-workspace/shared-utility';
import { parseGetInvolvedSections } from '@jhnayak-workspace/shared-utility';
import { useUpdateGetInvolvedContent } from '../../../../../api-hooks/get-involved';
import { useToast } from '../../../../../providers/ToastProvider';
import ImageUploadField from '../../image-upload-field';
import { useHomeEditorStyles } from '../home/HomeEditor.styles';

type GetInvolvedEditorProps = {
  pageTitle: string;
  initialSections?: Record<string, unknown>;
};

const snapshotSections = (
  hero: GetInvolvedHeroSectionContent,
  contributions: GetInvolvedContributionsSectionContent,
  voices: GetInvolvedVoicesSectionContent,
  faq: { heading: string; items: FaqItem[] },
  contact: GetInvolvedContactSectionContent
) => JSON.stringify({ hero, contributions, voices, faq, contact });

const GetInvolvedEditor = ({
  initialSections,
  pageTitle,
}: GetInvolvedEditorProps) => {
  const styles = useHomeEditorStyles();
  const { showToast } = useToast();
  const updateMutation = useUpdateGetInvolvedContent();

  const parsed = parseGetInvolvedSections(
    initialSections as Record<string, unknown>
  );
  const [hero, setHero] = useState(() => parsed.hero);
  const [contributions, setContributions] = useState(
    () => parsed.contributions
  );
  const [voices, setVoices] = useState(() => parsed.voices);
  const [faq, setFaq] = useState(() => parsed.faq);
  const [contact, setContact] = useState(() => parsed.contact);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    snapshotSections(
      parsed.hero,
      parsed.contributions,
      parsed.voices,
      parsed.faq,
      parsed.contact
    )
  );

  useEffect(() => {
    const next = parseGetInvolvedSections(
      initialSections as Record<string, unknown>
    );
    setHero(next.hero);
    setContributions(next.contributions);
    setVoices(next.voices);
    setFaq(next.faq);
    setContact(next.contact);
    setSavedSnapshot(
      snapshotSections(
        next.hero,
        next.contributions,
        next.voices,
        next.faq,
        next.contact
      )
    );
  }, [initialSections]);

  const isDirty = useMemo(
    () =>
      snapshotSections(hero, contributions, voices, faq, contact) !==
      savedSnapshot,
    [contact, contributions, faq, hero, savedSnapshot, voices]
  );

  const handleSave = () => {
    if (!isDirty || updateMutation.isPending) return;

    updateMutation.mutate(
      {
        title: pageTitle,
        sections: {
          hero,
          contributions,
          voices,
          faq,
          contact,
        },
      },
      {
        onSuccess: () => {
          setSavedSnapshot(
            snapshotSections(hero, contributions, voices, faq, contact)
          );
          showToast(
            'Saved — Get Involved page will show your updates',
            'success'
          );
        },
        onError: (err: unknown) => {
          const maybeAxios = err as {
            response?: { data?: { message?: string } };
          };
          showToast(
            maybeAxios.response?.data?.message ??
              'Failed to save Get Involved content',
            'error'
          );
        },
      }
    );
  };

  const updateContribution = (id: string, patch: Partial<ContributionItem>) => {
    setContributions((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const addContribution = () => {
    const id = `contribution-${Date.now()}`;
    setContributions((prev) => ({
      ...prev,
      items: [
        {
          id,
          title: 'New Contribution',
          body: '',
          commitment: 'Commitment:',
          buttonLabel: 'Learn More',
          imageSrc: '/assets/our-story.jpg',
          imageAlt: 'Contribution image',
          icon: 'clock',
        },
        ...prev.items,
      ],
    }));
  };

  const removeContribution = (id: string) => {
    setContributions((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const updateFaq = (id: string, patch: Partial<FaqItem>) => {
    setFaq((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const addFaq = () => {
    const id = `faq-${Date.now()}`;
    setFaq((prev) => ({
      ...prev,
      items: [{ id, question: 'New question', answer: '' }, ...prev.items],
    }));
  };

  const removeFaq = (id: string) => {
    setFaq((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  return (
    <Box sx={styles.root}>
      <Box sx={styles.stickyBar}>
        <Box>
          <Typography component="h2" sx={styles.title}>
            Edit Get Involved
          </Typography>
          <Typography sx={styles.subtitle}>
            Manage contribution cards, volunteer voices, FAQs, and contact CTA.
          </Typography>
        </Box>
        <Button
          sx={{
            ...styles.saveButton,
            ...(isDirty ? styles.saveButtonActive : styles.saveButtonIdle),
          }}
          onClick={handleSave}
          disabled={!isDirty || updateMutation.isPending}
        >
          {updateMutation.isPending ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            'Save changes'
          )}
        </Button>
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Hero</Typography>
          <Typography sx={styles.sectionHint}>
            Opening section copy and image.
          </Typography>
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Headline</Typography>
          <Box
            component="textarea"
            sx={styles.textarea}
            value={hero.headline}
            onChange={(event) =>
              setHero((prev) => ({ ...prev, headline: event.target.value }))
            }
          />
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Body</Typography>
          <Box
            component="textarea"
            sx={styles.textarea}
            value={hero.body}
            onChange={(event) =>
              setHero((prev) => ({ ...prev, body: event.target.value }))
            }
          />
        </Box>
        <ImageUploadField
          label="Hero image"
          value={hero.imageSrc}
          onChange={(url) => setHero((prev) => ({ ...prev, imageSrc: url }))}
        />
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Image alt text</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={hero.imageAlt}
            onChange={(event) =>
              setHero((prev) => ({ ...prev, imageAlt: event.target.value }))
            }
          />
        </Box>
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Contribution Cards</Typography>
          <Typography sx={styles.sectionHint}>
            Add, delete, and edit contribution choices.
          </Typography>
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Section heading</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={contributions.heading}
            onChange={(event) =>
              setContributions((prev) => ({
                ...prev,
                heading: event.target.value,
              }))
            }
          />
        </Box>
        <Button sx={styles.secondaryButton} onClick={addContribution}>
          Add contribution
        </Button>
        {contributions.items.map((item) => (
          <Box key={item.id} sx={styles.ctaBlock}>
            <Box sx={styles.row}>
              <Box sx={styles.field}>
                <Typography sx={styles.label}>Title</Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  value={item.title}
                  onChange={(event) =>
                    updateContribution(item.id, { title: event.target.value })
                  }
                />
              </Box>
              <Box sx={styles.field}>
                <Typography sx={styles.label}>Button label</Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  value={item.buttonLabel}
                  onChange={(event) =>
                    updateContribution(item.id, {
                      buttonLabel: event.target.value,
                    })
                  }
                />
              </Box>
            </Box>
            <Box sx={styles.field}>
              <Typography sx={styles.label}>Body</Typography>
              <Box
                component="textarea"
                sx={styles.textarea}
                value={item.body}
                onChange={(event) =>
                  updateContribution(item.id, { body: event.target.value })
                }
              />
            </Box>
            <Box sx={styles.row}>
              <Box sx={styles.field}>
                <Typography sx={styles.label}>Commitment</Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  value={item.commitment}
                  onChange={(event) =>
                    updateContribution(item.id, {
                      commitment: event.target.value,
                    })
                  }
                />
              </Box>
              <Box sx={styles.field}>
                <Typography sx={styles.label}>Icon</Typography>
                <Box
                  component="select"
                  sx={styles.input}
                  value={item.icon}
                  onChange={(event) =>
                    updateContribution(item.id, {
                      icon: event.target.value as ContributionItem['icon'],
                    })
                  }
                >
                  <option value="clock">Clock</option>
                  <option value="handshake">Handshake</option>
                  <option value="bullhorn">Bullhorn</option>
                </Box>
              </Box>
            </Box>
            <ImageUploadField
              label="Card image"
              value={item.imageSrc}
              onChange={(url) => updateContribution(item.id, { imageSrc: url })}
            />
            <Box sx={styles.field}>
              <Typography sx={styles.label}>Image alt text</Typography>
              <Box
                component="input"
                sx={styles.input}
                value={item.imageAlt}
                onChange={(event) =>
                  updateContribution(item.id, { imageAlt: event.target.value })
                }
              />
            </Box>
            <Box component="label" sx={styles.label}>
              <Box
                component="input"
                type="checkbox"
                checked={Boolean(item.primary)}
                onChange={(event) =>
                  updateContribution(item.id, { primary: event.target.checked })
                }
              />{' '}
              Use orange primary button
            </Box>
            <Button
              sx={styles.dangerButton}
              onClick={() => removeContribution(item.id)}
              disabled={contributions.items.length <= 1}
            >
              Delete contribution
            </Button>
          </Box>
        ))}
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Voices</Typography>
          <Typography sx={styles.sectionHint}>
            Testimonial section under the contribution cards.
          </Typography>
        </Box>
        <Box sx={styles.row}>
          <Box sx={styles.field}>
            <Typography sx={styles.label}>Heading</Typography>
            <Box
              component="input"
              sx={styles.input}
              value={voices.heading}
              onChange={(event) =>
                setVoices((prev) => ({
                  ...prev,
                  heading: event.target.value,
                }))
              }
            />
          </Box>
          <Box sx={styles.field}>
            <Typography sx={styles.label}>Author name</Typography>
            <Box
              component="input"
              sx={styles.input}
              value={voices.authorName}
              onChange={(event) =>
                setVoices((prev) => ({
                  ...prev,
                  authorName: event.target.value,
                }))
              }
            />
          </Box>
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Body</Typography>
          <Box
            component="textarea"
            sx={styles.textarea}
            value={voices.body}
            onChange={(event) =>
              setVoices((prev) => ({ ...prev, body: event.target.value }))
            }
          />
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Quote</Typography>
          <Box
            component="textarea"
            sx={{ ...styles.textarea, minHeight: 150 }}
            value={voices.quote}
            onChange={(event) =>
              setVoices((prev) => ({ ...prev, quote: event.target.value }))
            }
          />
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Author role</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={voices.authorRole}
            onChange={(event) =>
              setVoices((prev) => ({
                ...prev,
                authorRole: event.target.value,
              }))
            }
          />
        </Box>
        <ImageUploadField
          label="Author image"
          value={voices.authorImageSrc}
          onChange={(url) =>
            setVoices((prev) => ({ ...prev, authorImageSrc: url }))
          }
        />
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Author image alt</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={voices.authorImageAlt}
            onChange={(event) =>
              setVoices((prev) => ({
                ...prev,
                authorImageAlt: event.target.value,
              }))
            }
          />
        </Box>
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>FAQ</Typography>
          <Typography sx={styles.sectionHint}>
            Common questions shown near the bottom of the page.
          </Typography>
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Heading</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={faq.heading}
            onChange={(event) =>
              setFaq((prev) => ({ ...prev, heading: event.target.value }))
            }
          />
        </Box>
        <Button sx={styles.secondaryButton} onClick={addFaq}>
          Add question
        </Button>
        {faq.items.map((item) => (
          <Box key={item.id} sx={styles.ctaBlock}>
            <Box sx={styles.field}>
              <Typography sx={styles.label}>Question</Typography>
              <Box
                component="input"
                sx={styles.input}
                value={item.question}
                onChange={(event) =>
                  updateFaq(item.id, { question: event.target.value })
                }
              />
            </Box>
            <Box sx={styles.field}>
              <Typography sx={styles.label}>Answer</Typography>
              <Box
                component="textarea"
                sx={styles.textarea}
                value={item.answer}
                onChange={(event) =>
                  updateFaq(item.id, { answer: event.target.value })
                }
              />
            </Box>
            <Button
              sx={styles.dangerButton}
              onClick={() => removeFaq(item.id)}
              disabled={faq.items.length <= 1}
            >
              Delete question
            </Button>
          </Box>
        ))}
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Contact CTA</Typography>
          <Typography sx={styles.sectionHint}>
            Final question and button before the footer band.
          </Typography>
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Heading</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={contact.heading}
            onChange={(event) =>
              setContact((prev) => ({
                ...prev,
                heading: event.target.value,
              }))
            }
          />
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Body</Typography>
          <Box
            component="textarea"
            sx={styles.textarea}
            value={contact.body}
            onChange={(event) =>
              setContact((prev) => ({ ...prev, body: event.target.value }))
            }
          />
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Button label</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={contact.buttonLabel}
            onChange={(event) =>
              setContact((prev) => ({
                ...prev,
                buttonLabel: event.target.value,
              }))
            }
          />
        </Box>
      </Box>
    </Box>
  );
};

export default GetInvolvedEditor;
