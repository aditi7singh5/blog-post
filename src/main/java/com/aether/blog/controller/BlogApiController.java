package com.aether.blog.controller;

import com.aether.blog.model.Post;
import com.aether.blog.repository.PostRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.PostConstruct;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/posts")
@CrossOrigin(origins = "*")
public class BlogApiController {

    @Autowired
    private PostRepository postRepository;

    // Seed mock data if H2 database starts empty
    @PostConstruct
    public void seedData() {
        if (postRepository.count() == 0) {
            postRepository.save(new Post(
                "The Rise of Generative User Interfaces",
                "Exploring how AI is transforming interface design from static layouts to real-time generated experiences customized for every user.",
                "The interface of tomorrow won't be designed by a Human Designer in Figma. It will be assembled in real-time by an AI agent, specifically tailored to your current task, your preferences, and your emotional state. This is the era of Generative User Interfaces.\n\n" +
                "For decades, we have designed software using static layouts. We build dashboards with fixed grids, sidebar navigation, and standard input elements. While responsive design helped adapt these layouts to different screen sizes, the layout logic itself remained entirely rigid.\n\n" +
                "### What is Generative UI?\n" +
                "Generative UI refers to user interfaces that are created dynamically by artificial intelligence at runtime. Instead of calling a static API and returning a pre-built web page, an AI agent understands your intent and constructs the interface from a library of design tokens and components on the fly.\n\n" +
                "For example, if you ask a travel assistant to \"compare flights and hotels for my trip to Tokyo,\" it won't just output a wall of text. It might generate a custom split-screen comparison table, an interactive map highlighting the hotel locations, and a booking button next to each route.\n\n" +
                "### The Benefits of Contextual Interfaces\n" +
                "1. **Personalization**: The layout is optimized for your visual preferences (e.g., higher contrast, simplified visual forms, or detail-oriented graphs).\n" +
                "2. **Efficiency**: Only the elements required for the active conversation are rendered, reducing interface clutter.\n" +
                "3. **Dynamic Data Integration**: Multiple APIs can be combined into a single, cohesive widget rather than jumping between separate app modules.\n\n" +
                "While Generative UI is in its infancy, tools like Vercel's AI SDK are already showcasing what is possible. As developers, we must prepare for this shift by building highly flexible, component-based design systems that AIs can orchestrate seamlessly.",
                "Technology",
                6,
                "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
                "July 14, 2026"
            ));

            postRepository.save(new Post(
                "Minimalism in Digital Product Design",
                "How subtraction leads to multiplication when designing digital products. Learn the art of saying no to features and yes to clarity.",
                "Antoine de Saint-Exupéry once famously said: \"Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away.\" This philosophy is the foundation of minimal product design.\n\n" +
                "In the race to satisfy every user request, modern software has a natural tendency to bloat. We add tabs, toggles, buttons, and integrations, believing that more features equal a better product. But more often than not, this complexity overwhelms users and dilutes the core value proposition.\n\n" +
                "### Why Minimalism Wins\n" +
                "Minimalism in design isn't just about white space or thin fonts; it's about cognitive load reduction. Every visual element on a screen competes for the user's attention. By removing non-essential elements, you guide the user's focus directly to what matters most.\n\n" +
                "Consider Google Search. When it launched, portals like Yahoo and Excite were cluttered with links, directories, and ads. Google chose a single input field. By subtraction, they created the most successful tool in internet history.\n\n" +
                "### Practical Steps for Minimal Design\n" +
                "- **One Action Per Screen**: If possible, design screens that have one clear, dominant call to action.\n" +
                "- **Hide Secondary Actions**: Use progressive disclosure (menus, drawers, hover states) to tuck away advanced controls.\n" +
                "- **Leverage Whitespace**: Give elements breathing room. Whitespace isn't empty space; it is a structural element.\n" +
                "- **Maintain Typographic Hierarchy**: Use clear differences in font sizes and weights so the user's eyes can scan easily.\n\n" +
                "Next time you design a interface, don't ask \"What can I add?\" Ask \"What can I remove?\"",
                "Design",
                4,
                "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80",
                "July 10, 2026"
            ));

            postRepository.save(new Post(
                "Building Healthy Digital Boundaries",
                "Practical advice on managing screen time, avoiding digital burnout, and reclaiming focus in an era of continuous notifications.",
                "We live in an attention economy. Every notification, message, and feed is engineered to pull you away from your present moment. Reclaiming your focus requires deliberate friction.\n\n" +
                "Many of us begin our day by checking notifications before we even get out of bed. We check emails during lunch and scroll social media feeds while talking to loved ones. This constant state of context-switching keeps our minds in constant low-grade stress.\n\n" +
                "### Strategies to Reclaim Your Focus\n" +
                "1. **The Greyscale Method**: Turn your phone's display to greyscale. Removing color immediately makes your phone less rewarding to look at, lowering the unconscious desire to check it.\n" +
                "2. **App Blockers and Time Limits**: Use software to protect you from yourself. Set hard limits on social media and news apps, and configure them to lock you out during working hours.\n" +
                "3. **Physical Distance**: When sleeping or working, keep your phone in another room or inside a drawer. Out of sight, out of mind is surprisingly effective.\n" +
                "4. **Define Offline Hours**: Decide on a time (e.g., after 8 PM) when all work communications and screens are powered off. Use this time for reading, journaling, or spending quality time with family.\n\n" +
                "By establishing intentional boundaries with technology, we transition from being passive consumers to active owners of our time and energy.",
                "Lifestyle",
                5,
                "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
                "June 28, 2026"
            ));
        }
    }

    // CREATE
    @PostMapping
    public ResponseEntity<Post> createPost(@RequestBody Post post) {
        if (post.getDate() == null || post.getDate().isEmpty()) {
            LocalDate now = LocalDate.now();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMMM d, yyyy");
            post.setDate(now.format(formatter));
        }
        Post created = postRepository.save(post);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // READ ALL
    @GetMapping
    public List<Post> getAllPosts() {
        // Return posts sorted newest (highest ID) first
        return postRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    // READ ONE
    @GetMapping("/{id}")
    public ResponseEntity<Post> getPostById(@PathVariable Long id) {
        return postRepository.findById(id)
                .map(post -> new ResponseEntity<>(post, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<Post> updatePost(@PathVariable Long id, @RequestBody Post postDetails) {
        return postRepository.findById(id)
                .map(post -> {
                    post.setTitle(postDetails.getTitle());
                    post.setExcerpt(postDetails.getExcerpt());
                    post.setContent(postDetails.getContent());
                    post.setCategory(postDetails.getCategory());
                    post.setReadTime(postDetails.getReadTime());
                    post.setCoverUrl(postDetails.getCoverUrl());
                    // Keep original date or update it if provided
                    if (postDetails.getDate() != null && !postDetails.getDate().isEmpty()) {
                        post.setDate(postDetails.getDate());
                    }
                    Post updated = postRepository.save(post);
                    return new ResponseEntity<>(updated, HttpStatus.OK);
                })
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePost(@PathVariable Long id) {
        return postRepository.findById(id)
                .map(post -> {
                    postRepository.delete(post);
                    return new ResponseEntity<Void>(HttpStatus.NO_CONTENT);
                })
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }
}
